import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Hr,
  Link,
  Row,
  Column,
  Preview,
} from '@react-email/components';

interface PipelineStage {
  label: string;
  count: number;
  color: string;
}

interface Deadline {
  companyName: string;
  roleTitle: string;
  deadline: string;
  daysUntil: number;
}

interface StaleApp {
  companyName: string;
  roleTitle: string;
  status: string;
  daysSinceUpdate: number;
}

interface WeeklyDigestProps {
  userName: string;
  weekOf: string;
  pipeline: PipelineStage[];
  totalActive: number;
  deadlines: Deadline[];
  newRecommendations: number;
  staleApps: StaleApp[];
  appUrl: string;
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    bookmarked: 'Bookmarked',
    applied: 'Applied',
    online_assessment: 'OA',
    phone_screen: 'Phone Screen',
    interview: 'Interview',
    offer: 'Offer',
    rejected: 'Rejected',
    withdrawn: 'Withdrawn',
  };
  return labels[status] ?? status;
}

export function WeeklyDigestEmail({
  userName,
  weekOf,
  pipeline,
  totalActive,
  deadlines,
  newRecommendations,
  staleApps,
  appUrl,
}: WeeklyDigestProps) {
  const previewText = `Your week: ${totalActive} active application${totalActive !== 1 ? 's' : ''}, ${deadlines.length} deadline${deadlines.length !== 1 ? 's' : ''} this week`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={body}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={logoText}>InternTracker</Text>
            <Text style={headerSubtitle}>Weekly Digest - {weekOf}</Text>
          </Section>

          <Section style={content}>
            <Text style={greeting}>
              Hi {userName || 'there'},
            </Text>
            <Text style={paragraph}>
              Here is your weekly snapshot for the week of {weekOf}.
            </Text>

            {/* Pipeline Summary */}
            <Section style={sectionBlock}>
              <Text style={sectionTitle}>Pipeline Overview</Text>
              <Text style={sectionSubtitle}>
                {totalActive} active application{totalActive !== 1 ? 's' : ''}
              </Text>
              <Section style={pipelineContainer}>
                {pipeline.map((stage, i) => (
                  <Row key={i} style={pipelineRow}>
                    <Column style={pipelineLabelCol}>
                      <Text style={pipelineLabel}>{stage.label}</Text>
                    </Column>
                    <Column style={pipelineBarCol}>
                      <Section
                        style={{
                          ...pipelineBar,
                          backgroundColor: stage.color,
                          width: `${Math.max(stage.count > 0 ? 20 : 0, Math.min(stage.count * 24, 100))}%`,
                        }}
                      >
                        <Text style={pipelineBarText}>{stage.count}</Text>
                      </Section>
                    </Column>
                  </Row>
                ))}
              </Section>
            </Section>

            {/* Deadlines This Week */}
            {deadlines.length > 0 && (
              <Section style={sectionBlock}>
                <Text style={sectionTitle}>Deadlines This Week</Text>
                {deadlines.map((d, i) => (
                  <Section key={i} style={deadlineCard}>
                    <Row>
                      <Column style={{ width: '100%' }}>
                        <Text style={cardCompany}>{d.companyName}</Text>
                        <Text style={cardRole}>{d.roleTitle}</Text>
                      </Column>
                    </Row>
                    <Text
                      style={{
                        ...deadlineBadge,
                        backgroundColor: d.daysUntil <= 1 ? '#fef2f2' : d.daysUntil <= 3 ? '#fffbeb' : '#f0fdf4',
                        color: d.daysUntil <= 1 ? '#dc2626' : d.daysUntil <= 3 ? '#d97706' : '#16a34a',
                      }}
                    >
                      {d.daysUntil === 0
                        ? 'Due today'
                        : d.daysUntil === 1
                        ? 'Due tomorrow'
                        : `Due in ${d.daysUntil} days`}{' '}
                      - {d.deadline}
                    </Text>
                  </Section>
                ))}
              </Section>
            )}

            {/* New Recommendations */}
            {newRecommendations > 0 && (
              <Section style={recommendationCard}>
                <Row>
                  <Column style={recIconCol}>
                    <Text style={recIcon}>*</Text>
                  </Column>
                  <Column>
                    <Text style={recText}>
                      <strong>{newRecommendations} new recommendation{newRecommendations !== 1 ? 's' : ''}</strong>{' '}
                      waiting for you
                    </Text>
                    <Link href={`${appUrl}/recommendations`} style={recLink}>
                      Browse recommendations
                    </Link>
                  </Column>
                </Row>
              </Section>
            )}

            {/* Stale Applications */}
            {staleApps.length > 0 && (
              <Section style={sectionBlock}>
                <Text style={sectionTitle}>Needs Attention</Text>
                <Text style={sectionSubtitle}>
                  No activity in over 14 days
                </Text>
                {staleApps.map((app, i) => (
                  <Section key={i} style={staleCard}>
                    <Row>
                      <Column style={{ width: '100%' }}>
                        <Text style={cardCompany}>{app.companyName}</Text>
                        <Text style={cardRole}>
                          {app.roleTitle} - {statusLabel(app.status)}
                        </Text>
                      </Column>
                    </Row>
                    <Text style={staleNote}>
                      Last updated {app.daysSinceUpdate} days ago
                    </Text>
                  </Section>
                ))}
              </Section>
            )}

            {/* CTA */}
            <Section style={ctaSection}>
              <Link href={`${appUrl}/dashboard`} style={ctaButton}>
                Open Dashboard
              </Link>
            </Section>

            <Hr style={hr} />

            <Text style={footer}>
              InternTracker - Your internship application co-pilot
            </Text>
            <Text style={footerMuted}>
              You are receiving this because you enabled weekly digest emails.{' '}
              <Link href={`${appUrl}/settings`} style={footerLink}>
                Manage preferences
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: '#f3f4f6',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  margin: '0',
  padding: '0',
};

const container = {
  margin: '0 auto',
  maxWidth: '580px',
};

const header = {
  backgroundColor: '#185FA5',
  borderRadius: '12px 12px 0 0',
  padding: '32px 32px 28px',
  textAlign: 'center' as const,
};

const logoText = {
  fontSize: '20px',
  fontWeight: '700' as const,
  color: '#ffffff',
  margin: '0 0 4px',
  letterSpacing: '-0.3px',
};

const headerSubtitle = {
  fontSize: '14px',
  color: 'rgba(255,255,255,0.8)',
  margin: '0',
};

const content = {
  backgroundColor: '#ffffff',
  borderRadius: '0 0 12px 12px',
  padding: '32px',
};

const greeting = {
  fontSize: '16px',
  lineHeight: '24px',
  color: '#111827',
  fontWeight: '600' as const,
  margin: '0 0 8px',
};

const paragraph = {
  fontSize: '15px',
  lineHeight: '24px',
  color: '#4b5563',
  margin: '0 0 24px',
};

const sectionBlock = {
  marginBottom: '28px',
};

const sectionTitle = {
  fontSize: '14px',
  fontWeight: '700' as const,
  color: '#111827',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.5px',
  margin: '0 0 4px',
};

const sectionSubtitle = {
  fontSize: '13px',
  color: '#6b7280',
  margin: '0 0 16px',
};

const pipelineContainer = {
  width: '100%',
};

const pipelineRow = {
  marginBottom: '6px',
};

const pipelineLabelCol = {
  width: '110px',
  verticalAlign: 'middle' as const,
};

const pipelineLabel = {
  fontSize: '13px',
  color: '#374151',
  margin: '0',
};

const pipelineBarCol = {
  verticalAlign: 'middle' as const,
};

const pipelineBar = {
  borderRadius: '4px',
  padding: '3px 8px',
  minWidth: '28px',
  display: 'inline-block' as const,
};

const pipelineBarText = {
  fontSize: '12px',
  fontWeight: '600' as const,
  color: '#ffffff',
  margin: '0',
};

const deadlineCard = {
  backgroundColor: '#fafafa',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  padding: '14px 16px',
  marginBottom: '8px',
};

const cardCompany = {
  fontSize: '14px',
  fontWeight: '600' as const,
  color: '#111827',
  margin: '0 0 2px',
};

const cardRole = {
  fontSize: '13px',
  color: '#6b7280',
  margin: '0 0 8px',
};

const deadlineBadge = {
  fontSize: '12px',
  fontWeight: '600' as const,
  borderRadius: '4px',
  padding: '3px 8px',
  display: 'inline-block' as const,
  margin: '0',
};

const recommendationCard = {
  backgroundColor: '#eff6ff',
  border: '1px solid #bfdbfe',
  borderRadius: '8px',
  padding: '16px',
  marginBottom: '28px',
};

const recIconCol = {
  width: '32px',
  verticalAlign: 'top' as const,
};

const recIcon = {
  fontSize: '20px',
  color: '#185FA5',
  margin: '0',
  fontWeight: '700' as const,
};

const recText = {
  fontSize: '14px',
  color: '#1e3a5f',
  margin: '0 0 6px',
  lineHeight: '20px',
};

const recLink = {
  fontSize: '13px',
  color: '#185FA5',
  fontWeight: '600' as const,
  textDecoration: 'none',
};

const staleCard = {
  backgroundColor: '#fffbeb',
  border: '1px solid #fde68a',
  borderRadius: '8px',
  padding: '14px 16px',
  marginBottom: '8px',
};

const staleNote = {
  fontSize: '12px',
  color: '#92400e',
  fontWeight: '500' as const,
  margin: '0',
};

const ctaSection = {
  textAlign: 'center' as const,
  marginTop: '8px',
  marginBottom: '28px',
};

const ctaButton = {
  backgroundColor: '#185FA5',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: '600' as const,
  borderRadius: '8px',
  padding: '12px 28px',
  textDecoration: 'none',
  display: 'inline-block' as const,
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '0 0 16px',
};

const footer = {
  fontSize: '12px',
  color: '#9ca3af',
  margin: '0 0 8px',
  textAlign: 'center' as const,
};

const footerMuted = {
  fontSize: '11px',
  color: '#d1d5db',
  margin: '0',
  textAlign: 'center' as const,
};

const footerLink = {
  color: '#9ca3af',
  textDecoration: 'underline',
};
