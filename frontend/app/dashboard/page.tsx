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

  const handleClockIn = () => {
    if (!state.currentLocation) {
      getCurrentLocation();
    }
    // TODO: Implement clock in logic
    console.log('Clock in with location:', state.currentLocation);
  };

  const handleClockOut = () => {
    // TODO: Implement clock out logic
    console.log('Clock out');
  };

  return (
    <Layout className="min-h-screen">
      <Header className="bg-white shadow-sm flex items-center justify-between px-6">
        <div className="flex items-center space-x-4">
          <Title level={3} className="m-0 text-primary-600">
            Healthcare Shifts
          </Title>
        </div>
        <div className="flex items-center space-x-4">
          <Text className="hidden md:inline">Welcome, {user?.name}</Text>
          <Button 
            type="text" 
            icon={<UserOutlined />}
            className="hidden md:flex"
          />
          <Button 
            type="text" 
            icon={<LogoutOutlined />}
            href="/api/auth/logout"
          />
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
                    <div>
                      <Tag color="green">Available</Tag>
                    </div>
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
                    <div>
                      {state.currentLocation ? (
                        <Tag color="success">Location Available</Tag>
                      ) : (
                        <Tag color="warning">Location Needed</Tag>
                      )}
                    </div>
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
                    <div>
                      <Text strong>32.5 hrs</Text>
                    </div>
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
                    <div>
                      <Tag color="blue">Care Worker</Tag>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Main Actions */}
          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} md={12}>
              <Card className="healthcare-card">
                <Title level={4}>Clock In/Out</Title>
                <Text className="text-gray-600 block mb-4">
                  Start or end your shift with location validation
                </Text>
                <div className="space-x-2">
                  <Button 
                    type="primary" 
                    size="large"
                    icon={<ClockCircleOutlined />}
                    onClick={handleClockIn}
                    disabled={state.isLocationLoading}
                    loading={state.isLocationLoading}
                  >
                    Clock In
                  </Button>
                  <Button 
                    size="large"
                    onClick={handleClockOut}
                  >
                    Clock Out
                  </Button>
                </div>
                {state.locationError && (
                  <Alert
                    message="Location Error"
                    description={state.locationError}
                    type="error"
                    showIcon
                    className="mt-4"
                  />
                )}
              </Card>
            </Col>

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
  );
}

// Protect the page with Auth0
export default withPageAuthRequired(Dashboard);
