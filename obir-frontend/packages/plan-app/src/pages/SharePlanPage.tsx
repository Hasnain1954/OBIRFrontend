import { useParams } from 'react-router-dom';

export default function SharePlanPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div>
      <h1>Share Plan {id}</h1>
      <div style={{ marginTop: '2rem', background: '#f8f9fa', padding: '2rem', borderRadius: '0.25rem' }}>
        <p>Share plan with providers (Release 2).</p>
        <p>Features:</p>
        <ul>
          <li>Select provider organization</li>
          <li>Set edit permissions</li>
          <li>Provider can edit allocated sections</li>
          <li>Track changes/versions</li>
        </ul>
      </div>
    </div>
  );
}
