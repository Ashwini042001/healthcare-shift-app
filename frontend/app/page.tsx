'use client';

import { useUser } from '@auth0/nextjs-auth0/client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button, Card, Typography, Spin, Alert } from 'antd';
import { 
  HeartOutlined, 
  ClockCircleOutlined, 
  EnvironmentOutlined, 
  BarChartOutlined 
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export default function HomePage() {
  const { user, error, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user && !isLoading) {
      // Redirect authenticated users to dashboard
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Alert
          message="Authentication Error"
          description="There was an error with authentication. Please try again."
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen healthcare-gradient">
      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center text-white mb-12">
          <HeartOutlined className="text-6xl mb-4 text-white" />
          <Title level={1} className="text-white mb-4">
            Healthcare Shift Management
          </Title>
          <Paragraph className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
            Streamline healthcare worker shift tracking with location-based clock-in/out,
            real-time monitoring, and comprehensive analytics for better workforce management.
          </Paragraph>
          <div className="space-x-4">
            <Button 
              type="primary" 
              size="large"
              href="/api/auth/login"
              className="bg-white text-blue-600 border-white hover:bg-gray-100"
            >
              Get Started
            </Button>
            <Button 
              size="large"
              ghost
              href="#features"
            >
              Learn More
            </Button>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="grid md:grid-cols-3 gap-8 mb-12">
          <Card className="healthcare-card text-center">
            <ClockCircleOutlined className="text-4xl text-blue-600 mb-4" />
            <Title level={3}>Smart Clock In/Out</Title>
            <Paragraph className="text-gray-600">
              Location-validated shift tracking ensures staff clock in/out only when 
              they're within the designated healthcare facility perimeter.
            </Paragraph>
          </Card>

          <Card className="healthcare-card text-center">
            <EnvironmentOutlined className="text-4xl text-green-600 mb-4" />
            <Title level={3}>Location Monitoring</Title>
            <Paragraph className="text-gray-600">
              GPS-based perimeter controls with customizable radius settings 
              for accurate shift location verification.
            </Paragraph>
          </Card>

          <Card className="healthcare-card text-center">
            <BarChartOutlined className="text-4xl text-purple-600 mb-4" />
            <Title level={3}>Analytics Dashboard</Title>
            <Paragraph className="text-gray-600">
              Comprehensive reporting on staff hours, shift patterns, and 
              workforce analytics for better management decisions.
            </Paragraph>
          </Card>
        </div>

        {/* Benefits Section */}
        <div className="bg-white/10 backdrop-blur rounded-lg p-8 text-white">
          <Title level={2} className="text-center text-white mb-8">
            Why Choose Our Platform?
          </Title>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <Title level={4} className="text-white">For Healthcare Workers</Title>
              <ul className="text-white/90 space-y-2">
                <li>• Easy mobile-friendly clock in/out</li>
                <li>• Automatic location validation</li>
                <li>• Personal shift history tracking</li>
                <li>• Optional shift notes and documentation</li>
              </ul>
            </div>
            <div>
              <Title level={4} className="text-white">For Managers</Title>
              <ul className="text-white/90 space-y-2">
                <li>• Real-time staff monitoring</li>
                <li>• Configurable location perimeters</li>
                <li>• Comprehensive analytics dashboard</li>
                <li>• Shift pattern insights and reporting</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-12">
          <Title level={2} className="text-white mb-4">
            Ready to Transform Your Shift Management?
          </Title>
          <Button 
            type="primary" 
            size="large"
            href="/api/auth/login"
            className="bg-white text-blue-600 border-white hover:bg-gray-100"
          >
            Start Free Trial
          </Button>
        </div>
      </div>
    </div>
  );
}
