import { Button, Heading, Link, Text } from '@react-email/components';
import * as React from 'react';
import { Layout } from './components/layout';

export interface OrganizationInviteData {
  inviteLink: string;
  organizationName: string;
  inviterName: string;
  role: string;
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
const purple = { color: '#8b5cf6' };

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

export const OrganizationInviteEmail = ({
  inviteLink,
  organizationName,
  inviterName,
  role,
}: OrganizationInviteData) => (
  <Layout preview={`${inviterName} invited you to join ${organizationName}`}>
    <Heading style={heading}>You're invited!</Heading>
    <Text style={paragraph}>
      <strong style={white}>{inviterName}</strong> has invited you to join{' '}
      <strong style={white}>{organizationName}</strong> as a{' '}
      <strong style={purple}>{role}</strong>.
    </Text>
    <Button href={inviteLink} style={button}>
      Accept Invitation
    </Button>
    <Text style={linkText}>
      Or copy this link:{' '}
      <Link href={inviteLink} style={link}>
        {inviteLink}
      </Link>
    </Text>
  </Layout>
);

export const organizationInviteSubject = (data: OrganizationInviteData) =>
  `You've been invited to join ${data.organizationName} on CROW`;
