import { Body, Container, Head, Heading, Html, Text, Button, Section } from '@react-email/components';

interface CheckoutSuccessEmailProps {
  organizationName: string;
  modules: string[];
  billingPeriod: 'monthly' | 'annual';
  dashboardUrl: string;
}

export const CheckoutSuccessEmail = ({
  organizationName,
  modules,
  billingPeriod,
  dashboardUrl,
}: CheckoutSuccessEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Payment Successful! 🎉</Heading>
        <Text style={text}>
          Welcome to CROW AI, {organizationName}! Your subscription is now active.
        </Text>
        <Section style={infoSection}>
          <Text style={text}>
            <strong>Modules:</strong> {modules.join(', ')}
          </Text>
          <Text style={text}>
            <strong>Billing:</strong> {billingPeriod === 'annual' ? 'Annual' : 'Monthly'}
          </Text>
        </Section>
        <Button href={dashboardUrl} style={button}>
          Go to Dashboard
        </Button>
        <Text style={footer}>
          If you have any questions, please don't hesitate to reach out to our support team.
        </Text>
      </Container>
    </Body>
  </Html>
);

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  maxWidth: '560px',
  borderRadius: '8px',
};

const h1 = {
  color: '#333',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '40px 0',
  padding: '0 40px',
};

const text = {
  color: '#333',
  fontSize: '16px',
  lineHeight: '26px',
  padding: '0 40px',
};

const infoSection = {
  margin: '24px 0',
};

const button = {
  backgroundColor: '#5469d4',
  borderRadius: '5px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  padding: '12px 20px',
  margin: '24px 40px',
};

const footer = {
  color: '#8898aa',
  fontSize: '14px',
  lineHeight: '24px',
  padding: '0 40px',
  marginTop: '32px',
};

export default CheckoutSuccessEmail;
