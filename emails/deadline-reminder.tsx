import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Hr,
  Link,
} from '@react-email/components';

interface DeadlineReminderProps {
  userName: string;
  applications: {
    companyName: string;
    roleTitle: string;
    deadline: string;
    daysUntil: number;
  }[];
  appUrl: string;
}

function urgencyLabel(days: number): string {
  if (days <= 1) return 'TOMORROW';
  return `in ${days} days`;
}

export function DeadlineReminderEmail({
  userName,
  applications,
  appUrl,
}: DeadlineReminderProps) {
  return (
    <Html>
      <Head />
      <Body style={body}>
        <Container style={container}>
          <Text style={heading}>Upcoming Deadline Reminder</Text>
          <Text style={paragraph}>
            Hi {userName || 'there'},
          </Text>
          <Text style={paragraph}>
            You have {applications.length} application{applications.length !== 1 ? 's' : ''} with
            upcoming deadlines:
          </Text>

          {applications.map((app, i) => (
            <Section key={i} style={card}>
              <Text style={companyText}>{app.companyName}</Text>
              <Text style={roleText}>{app.roleTitle}</Text>
              <Text style={deadlineText}>
                Deadline: {app.deadline} ({urgencyLabel(app.daysUntil)})
              </Text>
            </Section>
          ))}

          <Hr style={hr} />

          <Text style={paragraph}>
            <Link href={`${appUrl}/applications`} style={link}>
              View your applications
            </Link>
          </Text>

          <Text style={footer}>
            InternTracker - Your internship application co-pilot
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: '#f9fafb',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '40px 20px',
  maxWidth: '560px',
};

const heading = {
  fontSize: '22px',
  fontWeight: '700' as const,
  color: '#111827',
  margin: '0 0 24px',
};

const paragraph = {
  fontSize: '15px',
  lineHeight: '24px',
  color: '#374151',
  margin: '0 0 16px',
};

const card = {
  backgroundColor: '#ffffff',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  padding: '16px',
  marginBottom: '12px',
};

const companyText = {
  fontSize: '15px',
  fontWeight: '600' as const,
  color: '#111827',
  margin: '0 0 2px',
};

const roleText = {
  fontSize: '14px',
  color: '#6b7280',
  margin: '0 0 8px',
};

const deadlineText = {
  fontSize: '13px',
  fontWeight: '500' as const,
  color: '#dc2626',
  margin: '0',
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '24px 0',
};

const link = {
  color: '#185FA5',
  textDecoration: 'underline',
};

const footer = {
  fontSize: '12px',
  color: '#9ca3af',
  margin: '24px 0 0',
};
