/**
 * View Assessment Page
 * Purpose: View submitted assessment (read-only)
 */
import { useParams } from 'react-router-dom';

export default function ViewAssessmentPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div>
      <h1>View Assessment {id}</h1>
      <div style={{ marginTop: '2rem', background: '#f8f9fa', padding: '2rem', borderRadius: '0.25rem' }}>
        <p>Read-only view of submitted assessment.</p>
        <p>Display all questions, responses, and attributions.</p>
      </div>
    </div>
  );
}
