'use client';

import { useUser, withPageAuthRequired } from '@auth0/nextjs-auth0/client';
import { Layout, Card, Row, Col, Button, Typography, Spin, Alert, Tag } from 'antd';
import { 
  ClockCircleOutlined, 
  UserOutlined, 
  EnvironmentOutlined,
  BarChartOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import { useApp } from '@/contexts/AppContext';
import { ClockInOut } from '@/components/ClockInOut';
import { RoleBasedRouter } from '@/components/RoleBasedRouter';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

function Dashboard() {
  const { user, isLoading } = useUser();
  const { state, getCurrentLocation } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Alert
          message="User not authenticated"
          description="Please login to access the dashboard."
          type="error"
          showIcon
        />
      </div>
    );
  }

  // Clock in/out functionality is now handled by the ClockInOut component

  return (
    <RoleBasedRouter>
      <Layout className="min-h-screen">
      <Header className="bg-white shadow-sm flex items-center justify-between px-6">
        <div className="flex items-center space-x-4">
          <Title level={3} className="m-0 text-primary-600">
            Healthcare Shifts
          </Title>
        </div>
        <div className="flex items-center space-x-4">
          <Text className="hidden md:inline">Welcome, {user.name}</Text>
          <Button type="text" icon={<UserOutlined />} className="hidden md:flex" />
          <Button type="text" icon={<LogoutOutlined />} href="/api/auth/logout" />
        </div>
      </Header>

      <Content className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Status Cards */}
          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} sm={12} lg={6}>
              <Card className="healthcare-card">
                <div className="flex items-center">
                  <ClockCircleOutlined className="text-2xl text-blue-500 mr-3" />
                  <div>
                    <Text className="text-gray-500 text-sm">Current Status</Text>
                    <Tag color="green">Available</Tag>
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card className="healthcare-card">
                <div className="flex items-center">
                  <EnvironmentOutlined className="text-2xl text-green-500 mr-3" />
                  <div>
                    <Text className="text-gray-500 text-sm">Location Status</Text>
                    {state.currentLocation ? (
                      <Tag color="success">Location Available</Tag>
                    ) : (
                      <Tag color="warning">Location Needed</Tag>
                    )}
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card className="healthcare-card">
                <div className="flex items-center">
                  <BarChartOutlined className="text-2xl text-purple-500 mr-3" />
                  <div>
                    <Text className="text-gray-500 text-sm">This Week</Text>
                    <Text strong>32.5 hrs</Text>
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card className="healthcare-card">
                <div className="flex items-center">
                  <UserOutlined className="text-2xl text-orange-500 mr-3" />
                  <div>
                    <Text className="text-gray-500 text-sm">Role</Text>
                    <Tag color="blue">{state.user?.role || 'Care Worker'}</Tag>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Clock In/Out */}
          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} md={12}>
              <Card className="healthcare-card">
                <Title level={4}>Clock In/Out</Title>
                <Text className="text-gray-600 block mb-4">
                  Start or end your shift with location validation
                </Text>
                <ClockInOut />
              </Card>
            </Col>

            {/* Quick Stats */}
            <Col xs={24} md={12}>
              <Card className="healthcare-card">
                <Title level={4}>Quick Stats</Title>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Text>Today's Hours:</Text>
                    <Text strong>0.0 hrs</Text>
                  </div>
                  <div className="flex justify-between">
                    <Text>Week Total:</Text>
                    <Text strong>32.5 hrs</Text>
                  </div>
                  <div className="flex justify-between">
                    <Text>Active Shift:</Text>
                    <Tag color="default">No Active Shift</Tag>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Recent Activity */}
          <Card className="healthcare-card">
            <Title level={4}>Recent Activity</Title>
            <Text className="text-gray-600">
              Your recent shift activity will appear here.
            </Text>
          </Card>

          {/* Offline Indicator */}
          {!state.isOnline && (
            <Alert
              message="You're currently offline"
              description="Some features may be limited. Your actions will sync when connection is restored."
              type="warning"
              showIcon
              className="mt-4"
            />
          )}
        </div>
      </Content>
      </Layout>
    </RoleBasedRouter>
  );
}

// Protect the page
export default withPageAuthRequired(Dashboard);
