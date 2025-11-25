# Business Rules

## Summary
- Indicative ranges exceeding $105,000 require manager approval
- Manual overrides and other agency funding inclusion trigger review workflows
- Assessment calculation model changes do not retroactively affect existing indicative ranges
- Draft assessments can be deleted; completed assessments are hidden but data retained
- Multiple approval triggers ensure quality control and prevent gaming the system

## Key Entities
- **Indicative Range**: Calculated funding range based on assessment
- **Assessment**: Client evaluation document (draft or completed status)
- **Manager**: Approval authority for flagged items
- **Weightings**: Calculation model parameters
- **Tier X**: Special field requiring additional review
- **Agency Funding**: External funding sources

## Detailed Requirements

### BR01 - High Indicative Ranges
- **Category**: Indicative Range
- **Title**: High Indicative Ranges
- **IF**: An indicative range exceeds $105,000
- **THEN**: Flag it for review for manager approval
- **Rationale**: Expensive indicative ranges will require peer review
- **Related Requirement**: (Not specified)

### BR02 - Other Agency Funding
- **Category**: Indicative Range
- **Title**: Other Agency Funding
- **IF**: Other agency funding is included
- **THEN**: Flag it for review for manager approval
- **Rationale**: (Not specified)
- **Related Requirement**: (Not specified)

### BR03 - Manual Override
- **Category**: Indicative Range
- **Title**: Manual Override
- **IF**: A range had been manually overode
- **THEN**: Flag it for review for manager approval
- **Rationale**: (Not specified)
- **Related Requirement**: (Not specified)

### BR04 - Tier X
- **Category**: Indicative Range
- **Title**: Tier X
- **IF**: Any Tier X field has been selected
- **THEN**: Flag it for review for manager approval
- **Rationale**: (Not specified)
- **Related Requirement**: (Not specified)

### BR05 - Changes to Calculations
- **Category**: Indicative Range
- **Title**: Changes to calculations
- **IF**: Weightings in the model are changed
- **THEN**: Keep the previously calculated indicative range
- **Rationale**: (Not specified)
- **Related Requirement**: (Not specified)

### BR06 - Updates to Assessments
- **Category**: Assessment
- **Title**: Updates to Assessments
- **IF**: An assessment has been updated after indicative range calculation
- **THEN**: Flag it for review for manager approval upon the second indicative range
- **Rationale**: To reduce gaming the initial assessment to raise the indicative range
- **Related Requirement**: (Not specified)

### BR07 - Assessment Deletion (Draft)
- **Category**: Assessment
- **Title**: Assessment Deletion
- **IF**: An assessment is still in-draft
- **THEN**: It can be deleted
- **Rationale**: (Not specified)
- **Related Requirement**: (Not specified)

### BR08 - Assessment Deletion (Completed)
- **Category**: Assessment
- **Title**: Assessment Deletion
- **IF**: An assessment has been completed
- **THEN**: It is hidden but the data remains
- **Rationale**: (Not specified)
- **Related Requirement**: (Not specified)
