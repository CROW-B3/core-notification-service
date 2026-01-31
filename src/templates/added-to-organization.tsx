import { Button, Heading, Link, Text } from '@react-email/components';
import * as React from 'react';
import { Layout } from './components/layout';

export interface AddedToOrganizationData {
  dashboardLink: string;
  organizationName: string;
  inviterName: string;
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

const linkText = {
  margin: '24px 0 0',
  fontSize: '13px',
  color: '#71717a',
};

const link = {
  color: '#a1a1aa',
  wordBreak: 'break-all' as const,
};

export const AddedToOrganizationEmail = ({
  dashboardLink,
  organizationName,
  inviterName,
}: AddedToOrganizationData) => (
  <Layout preview={`You've been added to ${organizationName}`}>
    <Heading style={heading}>Welcome to the team!</Heading>
    <Text style={paragraph}>
      <strong style={white}>{inviterName}</strong> has added you to{' '}
      <strong style={white}>{organizationName}</strong>.
    </Text>
    <Text style={paragraph}>
      You can now access the organization's dashboard and start collaborating
      with your team.
    </Text>
    <Button href={dashboardLink} style={button}>
      Go to Dashboard
    </Button>
    <Text style={linkText}>
      Or copy this link:{' '}
      <Link href={dashboardLink} style={link}>
        {dashboardLink}
      </Link>
    </Text>
  </Layout>
);

export const addedToOrganizationSubject = (data: AddedToOrganizationData) =>
  `You've been added to ${data.organizationName} on CROW`;
