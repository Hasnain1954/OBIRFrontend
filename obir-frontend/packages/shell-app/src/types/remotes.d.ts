/**
 * Module Federation Type Declarations
 * Purpose: TypeScript declarations for dynamically loaded remote modules
 */

declare module 'assessmentApp/routes' {
  import { FC } from 'react';
  const AssessmentRoutes: FC;
  export default AssessmentRoutes;
}

declare module 'rangeApp/routes' {
  import { FC } from 'react';
  const RangeRoutes: FC;
  export default RangeRoutes;
}

declare module 'planApp/routes' {
  import { FC } from 'react';
  const PlanRoutes: FC;
  export default PlanRoutes;
}

declare module 'workflowApp/routes' {
  import { FC } from 'react';
  const WorkflowRoutes: FC;
  export default WorkflowRoutes;
}

declare module 'reportingApp/routes' {
  import { FC } from 'react';
  const ReportingRoutes: FC;
  export default ReportingRoutes;
}

declare module 'adminApp/routes' {
  import { FC } from 'react';
  const AdminRoutes: FC;
  export default AdminRoutes;
}
