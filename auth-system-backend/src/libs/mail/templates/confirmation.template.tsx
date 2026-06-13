import React from 'react';
import { Body, Heading, Html, Link, Tailwind, Text } from 'react-email';

interface ConfirmationTemplateProps {
    domain: string;
    token: string;
}

export function ConfirmationTemplate({ domain, token }: ConfirmationTemplateProps) {
    const verificationLink = `${domain}/auth/new-verification?token=${token}`;
    
    return (
        <Tailwind>
            <Html>
                <Body className="text-black">
                    <Heading>Email Confirmation</Heading>
                    <Text>
                        Please confirm your email by clicking the link below:
                    </Text>
                    <Link href={verificationLink}>Confirm Email</Link>
                    <Text>
                        This link will expire in 1 hour. If you did not request this, please ignore this email.
                    </Text>
                    <Text>Thank you for using our service!</Text>
                </Body>
            </Html>
        </Tailwind>
    );
}