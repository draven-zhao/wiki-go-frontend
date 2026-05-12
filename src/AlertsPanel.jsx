import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import './alerts.css';

/**
 * AlertsPanel
 * 轮询后端 /alert/show 接口，实时展示告警列表。
 */
export default function AlertsPanel() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState('');

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const response = await fetch('/alert/show');
        const data = await response.json();
        if (data.code === 0) {
          setAlerts(data.data || []);
          setLastUpdate(new Date().toLocaleTimeString());
          setError(null);
        } else {
          console.warn('[AlertsPanel] Unexpected response', data);
        }
      } catch (e) {
        console.error('[AlertsPanel] Failed to fetch alerts', e);
        setError('获取告警失败，请检查后端服务是否运行');
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStateClass = (state) => {
    if (!state) return '';
    if (state === 'firing') return 'alert-state-firing';
    if (state === 'pending') return 'alert-state-pending';
    return 'alert-state-resolved';
  };

  const renderAlertCard = (item, index) => {
    const name = item['告警名称'] || '未知告警';
    const instance = item['实例'] || '';
    const description = item['描述信息'] || '';
    const solution = item['处理方法'] || '';
    const state = item['状态'] || '';

    return (
      <div key={index} className="alert-card">
        <div className="alert-card-header">
          <div className="alert-card-title">
            <span>🚨</span>
            {name}
          </div>
          {state && (
            <span className={`alert-card-state ${getStateClass(state)}`}>
              {state}
            </span>
          )}
        </div>

        <div className="alert-card-body">
          {instance && (
            <div className="alert-field">
              <div className="alert-field-label">
                <span>🖥️</span>
                实例
              </div>
              <span className="alert-instance">{instance}</span>
            </div>
          )}

          {description && (
            <div className="alert-field">
              <div className="alert-field-label">
                <span>📝</span>
                描述信息
              </div>
              <div className="alert-description">{description}</div>
            </div>
          )}

          {solution && (
            <div className="alert-field">
              <div className="alert-field-label">
                <span>💡</span>
                处理方法
              </div>
              <div className="alert-solution">
                <div className="markdown-body">
                  <ReactMarkdown>{solution}</ReactMarkdown>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="alert-footer">
          <span>告警 #{index + 1}</span>
          <span>更新于 {lastUpdate}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="alerts-panel">
      <div className="alerts-header">
        <h3>
          <span>🔔</span>
          实时告警
        </h3>
        {alerts.length > 0 && (
          <span className="alerts-badge">{alerts.length} 条告警</span>
        )}
      </div>

      <div className="alerts-body">
        {error && (
          <div className="alerts-error">{error}</div>
        )}

        {loading && (
          <div className="alerts-loading">
            <div className="alerts-loading-spinner"></div>
            <div>正在加载告警数据...</div>
          </div>
        )}

        {!loading && !error && alerts.length === 0 && (
          <div className="alerts-empty">
            <div className="alerts-empty-icon">✅</div>
            <div className="alerts-empty-text">暂无告警，系统运行正常</div>
          </div>
        )}

        {!loading && alerts.length > 0 && (
          <div className="alerts-list">
            {alerts.map(renderAlertCard)}
          </div>
        )}
      </div>
    </div>
  );
}
