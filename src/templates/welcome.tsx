import { Button, Heading, Text } from '@react-email/components';
import * as React from 'react';
import { Layout } from './components/layout';

export interface WelcomeData {
  name: string;
  dashboardLink: string;
}

const heading = {
  margin: '0 0 16px',
  fontSize: '24px',
  fontWeight: '600',
  color: '#ffffff',
};

const paragraph = {
  margin: '0 0 24px',
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#a1a1aa',
};

const white = { color: '#ffffff' };

const button = {
  display: 'inline-block',
  padding: '14px 28px',
  background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
  backgroundColor: '#8b5cf6',
  color: '#ffffff',
  textDecoration: 'none',
  borderRadius: '10px',
  fontWeight: '500',
  fontSize: '14px',
};

export const WelcomeEmail = ({ name, dashboardLink }: WelcomeData) => (
  <Layout preview={`Welcome to CROW, ${name}!`}>
    <Heading style={heading}>Welcome to CROW!</Heading>
    <Text style={paragraph}>
      Hey <strong style={white}>{name}</strong>, your account is all set up and
      ready to go.
    </Text>
    <Button href={dashboardLink} style={button}>
      Go to Dashboard
    </Button>
  </Layout>
);

export const welcomeSubject = (data: WelcomeData) =>
  `Welcome to CROW, ${data.name}!`;
