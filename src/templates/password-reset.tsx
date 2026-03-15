import { Button, Heading, Text } from '@react-email/components';
import * as React from 'react';
import { Layout } from './components/layout';

export interface PasswordResetData {
  resetLink: string;
  name?: string;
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

const disclaimer = {
  margin: '24px 0 0',
  fontSize: '13px',
  color: '#71717a',
};

export const PasswordResetEmail = ({ resetLink, name }: PasswordResetData) => (
  <Layout preview="Reset your CROW password">
    <Heading style={heading}>Reset your password</Heading>
    <Text style={paragraph}>
      Hey{name ? ` ${name}` : ''}, we received a request to reset your password.
      Click the button below to create a new one.
    </Text>
    <Button href={resetLink} style={button}>
      Reset Password
    </Button>
    <Text style={disclaimer}>
      If you didn't request this, you can safely ignore this email.
    </Text>
  </Layout>
);

export const passwordResetSubject = () => 'Reset your CROW password';
