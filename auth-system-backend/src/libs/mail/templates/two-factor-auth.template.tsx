import { Tailwind, Html, Body, Heading, Text } from 'react-email';
import React from 'react';


interface TwoFactorAuthTemplateProps {
    token: string;
}

export function TwoFactorAuthTemplate({ token }: TwoFactorAuthTemplateProps) {
    return (
        <Tailwind>
            <Html>
                <Body className="text-black">
                    <Heading>Two-Factor Authentication</Heading>
                    <Text>
                        Please use the following token to complete your login: <strong>{token}</strong>
                    </Text>
                    <Text>
                        Please enter this token in the login form to complete your authentication process. 
                        If you did not request this, please ignore this email.
                    </Text>
                    <Text>Thank you for using our service!</Text>
                </Body>
            </Html>
        </Tailwind>
    );
}