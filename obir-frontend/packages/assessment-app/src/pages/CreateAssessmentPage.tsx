/**
 * Create Assessment Page
 * Purpose: Create new assessment with life stage-driven questions
 * Design: Based on Figma complaint details design
 */
import { useNavigate } from 'react-router-dom';
import { useNotifications } from 'shared-ui';
import AssessmentFormBuilder from '../components/AssessmentFormBuilder';
import { assessmentService } from '../services/assessmentService';
import { AssessmentFormData } from '../types/assessment';
import './CreateAssessmentPage.css';

export default function CreateAssessmentPage() {
  const navigate = useNavigate();
  const notificationsHook = useNotifications();
  const showNotification = notificationsHook?.showNotification || ((message: string, type?: string) => {
    console.log(`[${type || 'info'}] ${message}`);
  });

  const handleSubmit = async (data: AssessmentFormData) => {
    try {
      const result = await assessmentService.submitAssessment(data);
      showNotification('Assessment submitted successfully!', 'success');
      // Redirect to range calculation page
      navigate(`/range/calculate/${result.assessmentId}`);
    } catch (error) {
      showNotification('Failed to submit assessment', 'error');
      console.error('Submit error:', error);
    }
  };

  const handleSaveDraft = async (data: AssessmentFormData) => {
    try {
      await assessmentService.saveDraft(data);
      showNotification('Draft saved', 'success');
    } catch (error) {
      console.error('Save draft error:', error);
    }
  };

  return (
    <div className="create-assessment-page">
      {/* Header */}
      <div className="page-header-section">
        <div className="page-header-wrapper">
          <button 
            className="back-link"
            onClick={() => navigate('/assessments')}
            type="button"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Assessments
          </button>
          <div className="page-header-content">
            <h1 className="page-main-title">Assessment Details</h1>
            <p className="page-subtitle">Complete all sections to submit a new assessment</p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="form-content-wrapper">
        <AssessmentFormBuilder 
          onSubmit={handleSubmit}
          onSaveDraft={handleSaveDraft}
        />
      </div>
    </div>
  );
}
