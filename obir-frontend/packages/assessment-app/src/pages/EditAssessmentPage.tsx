/**
 * Edit Assessment Page
 * Purpose: Edit draft assessment
 */
import { useParams } from 'react-router-dom';

export default function EditAssessmentPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div>
      <h1>Edit Assessment {id}</h1>
      <div style={{ marginTop: '2rem', background: '#f8f9fa', padding: '2rem', borderRadius: '0.25rem' }}>
        <p>Edit assessment form (similar to create but pre-populated).</p>
        <p>Only editable if status is Draft.</p>
      </div>
    </div>
  );
}
