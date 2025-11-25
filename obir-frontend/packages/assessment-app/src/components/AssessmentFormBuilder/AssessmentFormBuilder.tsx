/**
 * Assessment Form Builder Component
 * Purpose: Dynamic form with life stage selection and question rendering
 * Design: Updated to match Figma design with numbered sections
 */
import React, { useEffect, useState } from 'react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { Select, Input, Textarea, Button, Card, useAutosave, useNotifications } from 'shared-ui';
import LikertScale from '../LikertScale';
import DigitalSignature from '../DigitalSignature';
import { AssessmentFormData, LifeStage, QuestionType, Question } from '../../types/assessment';
import { AssessmentStatus } from '../../types/assessment';
import { assessmentFormSchema } from '../../schemas/assessmentSchema';
import { getTemplateByLifeStage } from '../../data/mockAssessmentData';
import { assessmentService } from '../../services/assessmentService';
import './AssessmentFormBuilder.css';

export interface AssessmentFormBuilderProps {
  assessment?: AssessmentFormData;
  onSubmit: (data: AssessmentFormData) => void;
  onSaveDraft?: (data: AssessmentFormData) => void;
  readOnly?: boolean;
}

const AssessmentFormBuilder: React.FC<AssessmentFormBuilderProps> = ({
  assessment,
  onSubmit,
  onSaveDraft,
  readOnly = false,
}) => {
  const navigate = useNavigate();
  const notificationsHook = useNotifications();
  const showNotification = notificationsHook?.showNotification || ((message: string, type?: string) => {
    console.log(`[${type || 'info'}] ${message}`);
  });
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: assessment || {
      clientId: '',
      clientName: '',
      lifeStage: undefined,
      responses: [],
      status: AssessmentStatus.DRAFT,
    },
  });

  const selectedLifeStage = watch('lifeStage');
  const formData = watch();

  // Load questions based on selected life stage
  useEffect(() => {
    if (selectedLifeStage) {
      const template = getTemplateByLifeStage(selectedLifeStage);
      if (template) {
        setQuestions(template.questions);
      }
    } else {
      setQuestions([]);
    }
  }, [selectedLifeStage]);

  // Autosave draft every 30 seconds
  const handleAutosave = async (data: AssessmentFormData) => {
    if (onSaveDraft && !readOnly) {
      try {
        setIsSaving(true);
        await assessmentService.saveDraft(data);
        showNotification('Draft saved automatically', 'success');
      } catch (error) {
        console.error('Autosave failed:', error);
      } finally {
        setIsSaving(false);
      }
    }
  };

  useAutosave({
    data: formData,
    onSave: handleAutosave,
    interval: 30000,
    enabled: !!onSaveDraft && !readOnly,
  });

  const handleManualSaveDraft = async () => {
    if (onSaveDraft) {
      try {
        setIsSaving(true);
        await assessmentService.saveDraft(formData);
        showNotification('Draft saved successfully', 'success');
        onSaveDraft(formData);
      } catch (error) {
        showNotification('Failed to save draft', 'error');
      } finally {
        setIsSaving(false);
      }
    }
  };

  const renderQuestion = (question: Question, index: number) => {
    // const responsePath = `responses.${index}` as const;
    const valuePath = `responses.${index}.value` as const;

    switch (question.type) {
      case QuestionType.LIKERT:
        return (
          <Controller
            key={question.id}
            name={valuePath}
            control={control}
            render={({ field }) => (
              <LikertScale
                questionId={question.id}
                label={question.text}
                value={field.value as number}
                onChange={(value) => {
                  field.onChange(value);
                  setValue(`responses.${index}.questionId`, question.id);
                  if (question.domain) {
                    setValue(`responses.${index}.attribution`, {
                      questionId: question.id,
                      domain: question.domain,
                      score: value,
                    });
                  }
                }}
                error={errors.responses?.[index]?.value?.message}
                disabled={readOnly}
              />
            )}
          />
        );

      case QuestionType.TEXT:
        return (
          <Controller
            key={question.id}
            name={valuePath}
            control={control}
            render={({ field }) => (
              <Textarea
                label={question.text}
                value={field.value as string}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                  field.onChange(e.target.value);
                  setValue(`responses.${index}.questionId`, question.id);
                }}
                error={errors.responses?.[index]?.value?.message}
                helperText={question.helperText}
                required={question.required}
                disabled={readOnly}
                rows={4}
              />
            )}
          />
        );

      case QuestionType.DROPDOWN:
        return (
          <Controller
            key={question.id}
            name={valuePath}
            control={control}
            render={({ field }) => (
              <Select
                label={question.text}
                options={question.options || []}
                value={field.value as string}
                onChange={(value: string) => {
                  field.onChange(value);
                  setValue(`responses.${index}.questionId`, question.id);
                }}
                error={errors.responses?.[index]?.value?.message}
                helperText={question.helperText}
                required={question.required}
                disabled={readOnly}
                placeholder="Select an option"
              />
            )}
          />
        );

      case QuestionType.NUMBER:
        return (
          <Controller
            key={question.id}
            name={valuePath}
            control={control}
            render={({ field }) => (
              <Input
                type="number"
                label={question.text}
                value={field.value as string}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  field.onChange(Number(e.target.value));
                  setValue(`responses.${index}.questionId`, question.id);
                }}
                error={errors.responses?.[index]?.value?.message}
                helperText={question.helperText}
                required={question.required}
                disabled={readOnly}
                min={question.min}
                max={question.max}
              />
            )}
          />
        );

      default:
        return null;
    }
  };

  const handleFormSubmit: SubmitHandler<AssessmentFormData> = (data) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="assessment-form">
      <Card title={
        <div className="section-header">
          <span className="section-number">1</span>
          <span className="section-title">Client Information</span>
        </div>
      }>
        <div className="form-grid">
          <Controller
            name="clientId"
            control={control}
            render={({ field }) => (
              <Input
                label="Client ID"
                {...field}
                error={errors.clientId?.message}
                required
                disabled={readOnly}
              />
            )}
          />
          <Controller
            name="clientName"
            control={control}
            render={({ field }) => (
              <Input
                label="Client Name"
                {...field}
                error={errors.clientName?.message}
                required
                disabled={readOnly}
              />
            )}
          />
        </div>

        <Controller
          name="lifeStage"
          control={control}
          render={({ field }) => (
            <Select
              label="Life Stage"
              options={[
                { value: LifeStage.INFANT, label: 'Infant (0-2 years)' },
                { value: LifeStage.CHILD, label: 'Child (3-12 years)' },
                { value: LifeStage.ADOLESCENT, label: 'Adolescent (13-17 years)' },
                { value: LifeStage.ADULT, label: 'Adult (18-64 years)' },
                { value: LifeStage.OLDER_ADULT, label: 'Older Adult (65+ years)' },
              ]}
              value={field.value}
              onChange={field.onChange}
              error={errors.lifeStage?.message}
              required
              disabled={readOnly}
              placeholder="Select a life stage"
            />
          )}
        />
      </Card>

      {questions.length > 0 && (
        <Card title={
          <div className="section-header">
            <span className="section-number">2</span>
            <span className="section-title">Assessment Questions</span>
          </div>
        }>
          <div className="questions-container">
            {questions.map((question, index) => (
              <div key={question.id} className="question-item">
                {renderQuestion(question, index)}
              </div>
            ))}
          </div>
        </Card>
      )}

      {!readOnly && questions.length > 0 && (
        <Card title={
          <div className="section-header">
            <span className="section-number">3</span>
            <span className="section-title">Signature</span>
          </div>
        }>
          <Controller
            name="signature"
            control={control}
            render={({ field }) => (
              <DigitalSignature
                signature={field.value}
                onSign={(signatureData) => {
                  field.onChange(signatureData);
                  setValue('signedAt', new Date());
                }}
                onClear={() => {
                  field.onChange('');
                  setValue('signedAt', undefined);
                }}
                error={errors.signature?.message}
                disabled={readOnly}
              />
            )}
          />
        </Card>
      )}

      {!readOnly && (
        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/assessments')}
            style={{
              background: '#E2E8F0',
              color: '#1D2530',
              border: 'none'
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Cancel
          </Button>
          <div style={{ display: 'flex', gap: '12px' }}>
            {onSaveDraft && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleManualSaveDraft}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save as Draft'}
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              style={{
                background: 'linear-gradient(to right, #648A33 0%, #8ACC33 100%)',
                border: 'none',
                color: '#FFFFFF'
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Save Assessment
            </Button>
          </div>
        </div>
      )}
    </form>
  );
};

export default AssessmentFormBuilder;
