import { Body, Container, Head, Heading, Html, Text, Button, Section } from '@react-email/components';

interface PaymentFailedEmailProps {
  organizationName: string;
  errorMessage?: string;
  updatePaymentUrl: string;
}

export const PaymentFailedEmail = ({
  organizationName,
  errorMessage,
  updatePaymentUrl,
}: PaymentFailedEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Payment Failed</Heading>
        <Text style={text}>
          Hi {organizationName},
        </Text>
        <Text style={text}>
          We were unable to process your payment. Please update your payment method to continue using CROW AI.
        </Text>
        {errorMessage && (
          <Section style={errorSection}>
            <Text style={errorText}>
              <strong>Error:</strong> {errorMessage}
            </Text>
          </Section>
        )}
        <Text style={text}>
          Common reasons for payment failures include:
        </Text>
        <ul style={list}>
          <li style={listItem}>Insufficient funds</li>
          <li style={listItem}>Expired card</li>
          <li style={listItem}>Incorrect card details</li>
          <li style={listItem}>Card issuer declined the transaction</li>
        </ul>
        <Button href={updatePaymentUrl} style={button}>
          Update Payment Method
        </Button>
        <Text style={footer}>
          If you continue to experience issues, please contact your bank or our support team for assistance.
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
  color: '#e74c3c',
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

const errorSection = {
  backgroundColor: '#fff5f5',
  borderLeft: '4px solid #e74c3c',
  margin: '24px 40px',
  padding: '16px',
};

const errorText = {
  color: '#c53030',
  fontSize: '14px',
  lineHeight: '24px',
  margin: 0,
  padding: 0,
};

const list = {
  padding: '0 40px',
  margin: '16px 0',
};

const listItem = {
  color: '#333',
  fontSize: '16px',
  lineHeight: '26px',
  marginBottom: '8px',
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

export default PaymentFailedEmail;
