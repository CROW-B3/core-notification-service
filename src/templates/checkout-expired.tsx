import { Body, Container, Head, Heading, Html, Text, Button } from '@react-email/components';

interface CheckoutExpiredEmailProps {
  organizationName: string;
  retryUrl: string;
}

export const CheckoutExpiredEmail = ({
  organizationName,
  retryUrl,
}: CheckoutExpiredEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Checkout Session Expired</Heading>
        <Text style={text}>
          Hi {organizationName},
        </Text>
        <Text style={text}>
          Your checkout session has expired. This happens automatically after 24 hours of inactivity.
        </Text>
        <Text style={text}>
          Don't worry! You can easily start a new checkout session and complete your subscription.
        </Text>
        <Button href={retryUrl} style={button}>
          Complete Your Subscription
        </Button>
        <Text style={footer}>
          If you have any questions or need assistance, please contact our support team.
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

export default CheckoutExpiredEmail;
