import React, { useEffect, useState } from 'react';
import { BuilderCanvas } from './BuilderCanvas';
import { BuilderChatPanel } from './BuilderChatPanel';
import { HostWebsiteModal } from './HostWebsiteModal';
import { useBuilder } from './BuilderContext';
import { useAuth } from '../../contexts/AuthContext';
import { HostedSite, fetchCallerWorkspace, listWorkspaceSites } from '../../services/siteHostingApi';
import { Monitor, Smartphone, Tablet, ZoomIn, ZoomOut, Eye, EyeOff, Rocket, AlertTriangle } from 'lucide-react';
import './BuilderLayout.css';

const DeviceToggle: React.FC<{ device: any, setDevice: any }> = ({ device, setDevice }) => (
    <div className="dev-toggle-container">
        <button
            onClick={() => setDevice('desktop')}
            className={`dev-toggle-btn ${device === 'desktop' ? 'active' : 'inactive'}`}
            aria-label="Desktop view"
        >
            <Monitor size={16} />
        </button>
        <button
            onClick={() => setDevice('tablet')}
            className={`dev-toggle-btn ${device === 'tablet' ? 'active' : 'inactive'}`}
            aria-label="Tablet view"
        >
            <Tablet size={16} />
        </button>
        <button
            onClick={() => setDevice('mobile')}
            className={`dev-toggle-btn ${device === 'mobile' ? 'active' : 'inactive'}`}
            aria-label="Mobile view"
        >
            <Smartphone size={16} />
        </button>
    </div>
);

export const BuilderLayout: React.FC = () => {
    const { device, setDevice, zoom, setZoom, isPreviewMode, setIsPreviewMode } = useBuilder();
    const { isAuthenticated, userAttributes, getJwtToken } = useAuth();
    const [hostOpen, setHostOpen] = useState(false);
    const [paymentBanner, setPaymentBanner] = useState<'success' | 'failed' | null>(null);
    const [trafficAlertSite, setTrafficAlertSite] = useState<HostedSite | null>(null);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const sp = params.get('site_payment');
        if (sp === 'success' || sp === 'failed') {
            setPaymentBanner(sp);
            setHostOpen(true);
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated) return;
        let cancelled = false;
        (async () => {
            try {
                const token = await getJwtToken();
                if (!token) return;
                const ws = await fetchCallerWorkspace(userAttributes?.email, token);
                if (!ws?.code || cancelled) return;
                const sites = await listWorkspaceSites(ws.code, token).catch(() => []);
                if (cancelled) return;
                const alertSite = sites.find((s) => s.limit_reached || s.status === 'OVER_LIMIT' || s.upgrade_recommended);
                setTrafficAlertSite(alertSite || null);
            } catch (_) {
                // Non-blocking background check for traffic limit popup.
            }
        })();
        return () => { cancelled = true; };
    }, [isAuthenticated, userAttributes, getJwtToken]);

    return (
        <div className={`builder-root ${isPreviewMode ? 'preview-active' : ''}`} style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#030712' }}>
            <header className="builder-header">
                <div className="brand-section">
                    <div className="brand-icon-wrapper">
                        <span className="brand-icon-text">N</span>
                    </div>
                    <div className="brand-title-text">Actecal Studio</div>
                </div>

                {!isPreviewMode && (
                    <div>
                        <DeviceToggle device={device} setDevice={setDevice} />
                    </div>
                )}

                <div className="builder-controls">
                    {!isPreviewMode && (
                        <div className="zoom-controls">
                            <button onClick={() => setZoom(Math.max(0.5, zoom - 0.1))} className="zoom-btn" aria-label="Zoom out"><ZoomOut size={14} /></button>
                            <span className="zoom-value">{Math.round(zoom * 100)}%</span>
                            <button onClick={() => setZoom(Math.min(1.5, zoom + 0.1))} className="zoom-btn" aria-label="Zoom in"><ZoomIn size={14} /></button>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setHostOpen(true)}
                        style={{
                            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: 8,
                            padding: '6px 12px',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                        }}
                    >
                        <Rocket size={14} /> Host Website
                    </button>

                    <button 
                        className={`preview-toggle-btn ${isPreviewMode ? 'active' : ''}`} 
                        onClick={() => setIsPreviewMode(!isPreviewMode)}
                        title={isPreviewMode ? 'Exit Preview' : 'Enter Preview'}
                    >
                        {isPreviewMode ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>
            </header>

            {trafficAlertSite && (
                <div
                    style={{
                        background: trafficAlertSite.limit_reached ? '#7f1d1d' : '#78350f',
                        color: '#fef3c7',
                        padding: '8px 16px',
                        fontSize: 13,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                    }}
                >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <AlertTriangle size={15} />
                        {trafficAlertSite.limit_reached
                            ? `Traffic limit reached on ${trafficAlertSite.domain} (${trafficAlertSite.usage_pct}% used). Upgrade hosting to keep your site online.`
                            : `High traffic alert: ${trafficAlertSite.domain} has used ${trafficAlertSite.usage_pct}% of its monthly view limit.`}
                    </span>
                    <button
                        type="button"
                        onClick={() => setHostOpen(true)}
                        style={{
                            background: '#fbbf24',
                            color: '#111827',
                            border: 'none',
                            borderRadius: 6,
                            padding: '4px 10px',
                            fontWeight: 700,
                            fontSize: 12,
                            cursor: 'pointer',
                        }}
                    >
                        Upgrade Plan
                    </button>
                </div>
            )}

            <div className="builder-main-content">
                {!isPreviewMode && <BuilderChatPanel />}
                <BuilderCanvas />
            </div>

            <HostWebsiteModal
                open={hostOpen}
                onClose={() => setHostOpen(false)}
                paymentBanner={paymentBanner}
                onSitesLoaded={(sites) => {
                    const alertSite = sites.find((s) => s.limit_reached || s.status === 'OVER_LIMIT' || s.upgrade_recommended);
                    setTrafficAlertSite(alertSite || null);
                }}
            />
        </div>
    );
};
