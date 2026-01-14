import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import * as React from 'react';

const body = {
  margin: '0',
  padding: '0',
  backgroundColor: '#0a0a0a',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};

const container = {
  maxWidth: '520px',
  margin: '0 auto',
  padding: '40px 20px',
};

const logoSection = {
  paddingBottom: '32px',
};

const content = {
  background:
    'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
  border: '1px solid rgba(139, 92, 246, 0.2)',
  borderRadius: '16px',
  padding: '32px',
};

const footer = {
  paddingTop: '32px',
  textAlign: 'center' as const,
};

const footerText = {
  margin: '0',
  fontSize: '12px',
  color: '#52525b',
};

interface LayoutProps {
  preview: string;
  children: React.ReactNode;
}

export const Layout = ({ preview, children }: LayoutProps) => (
  <Html>
    <Head />
    <Preview>{preview}</Preview>
    <Body style={body}>
      <Container style={container}>
        <Section style={logoSection}>
          <Img
            src="https://crowai.dev/favicon.webp"
            alt="CROW"
            width={40}
            height={40}
          />
        </Section>
        <Section style={content}>{children}</Section>
        <Section style={footer}>
          <Text style={footerText}>
            © {new Date().getFullYear()} CROW. All rights reserved.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);
