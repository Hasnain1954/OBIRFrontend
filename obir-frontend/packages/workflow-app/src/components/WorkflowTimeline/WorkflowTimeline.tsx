/**
 * Workflow Timeline Component
 * Purpose: Display chronological workflow events
 */
import React from 'react';
import { WorkflowTimelineEvent } from '../../types/workflow';
import './WorkflowTimeline.css';

export interface WorkflowTimelineProps {
  events: WorkflowTimelineEvent[];
}

const WorkflowTimeline: React.FC<WorkflowTimelineProps> = ({ events }) => {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEventIcon = (action: string) => {
    if (action.includes('Submitted')) return '📝';
    if (action.includes('Approved')) return '✅';
    if (action.includes('Rejected')) return '❌';
    if (action.includes('Assigned')) return '👤';
    if (action.includes('Comment')) return '💬';
    if (action.includes('Changes')) return '🔄';
    return '📌';
  };

  return (
    <div className="workflow-timeline">
      <h3 className="timeline-title">Activity Timeline</h3>
      <div className="timeline-container">
        {events.map((event, index) => (
          <div key={event.id} className="timeline-item">
            <div className="timeline-marker">
              <span className="timeline-icon">{getEventIcon(event.action)}</span>
              {index < events.length - 1 && <div className="timeline-line" />}
            </div>
            <div className="timeline-content">
              <div className="timeline-header">
                <span className="timeline-action">{event.action}</span>
                <span className="timeline-date">{formatDate(event.performedAt)}</span>
              </div>
              <div className="timeline-meta">
                <span className="timeline-performer">by {event.performedBy}</span>
              </div>
              {event.comment && (
                <div className="timeline-comment">
                  <p>{event.comment}</p>
                </div>
              )}
              {event.metadata && Object.keys(event.metadata).length > 0 && (
                <div className="timeline-metadata">
                  {Object.entries(event.metadata).map(([key, value]) => (
                    <span key={key} className="metadata-tag">
                      {key}: {String(value)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WorkflowTimeline;
