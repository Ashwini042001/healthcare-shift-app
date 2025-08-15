'use client';

import React, { useState } from 'react';
import { useUser, withPageAuthRequired } from '@auth0/nextjs-auth0/client';
import { 
  Layout, 
  Card, 
  Row, 
  Col, 
  Table, 
  Typography, 
  Spin, 
  Alert, 
  Tag, 
  Button, 
  Modal, 
  Form, 
  Input, 
  InputNumber,
  Select,
  message,
  Statistic,
  Space
} from 'antd';
import { 
  ClockCircleOutlined, 
  UserOutlined, 
  EnvironmentOutlined,
  BarChartOutlined,
  LogoutOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons';
import { useQuery, useMutation } from '@apollo/client';
import { useApp } from '@/contexts/AppContext';
import { RoleBasedRouter } from '@/components/RoleBasedRouter';
import { 
  GET_ACTIVE_SHIFTS,
  GET_ALL_SHIFTS,
  GET_DASHBOARD_STATS,
  GET_LOCATIONS,
  CREATE_LOCATION,
  UPDATE_LOCATION,
  DELETE_LOCATION
} from '@/lib/graphql-operations';

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface Shift {
  id: string;
  status: string;
  clockInTime: string;
  clockOutTime?: string;
  clockInAddress: string;
  clockOutAddress?: string;
  totalHours?: number;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  location: {
    id: string;
    name: string;
  };
  organization: {
    name: string;
  };
}

interface Location {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  organizationId: string;
  organization: {
    name: string;
  };
  isActive: boolean;
}

interface DashboardStats {
  totalActiveShifts: number;
  avgDailyHours: number;
  dailyClockIns: number;
  weeklyHoursByStaff: Array<{
    userId: string;
    userName: string;
    totalHours: number;
  }>;
}

function ManagerDashboard() {
  const { user, isLoading } = useUser();
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'active-shifts' | 'shift-history' | 'locations'>('dashboard');
  const [locationModal, setLocationModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [form] = Form.useForm();

  // Queries
  const { data: activeShiftsData, loading: activeShiftsLoading, refetch: refetchActiveShifts } = useQuery(GET_ACTIVE_SHIFTS);
  const { data: allShiftsData, loading: allShiftsLoading } = useQuery(GET_ALL_SHIFTS);
  const { data: locationsData, loading: locationsLoading, refetch: refetchLocations } = useQuery(GET_LOCATIONS);
  
  // For demo purposes, using a hardcoded organization ID. In real app, get from user context
  const { data: statsData, loading: statsLoading } = useQuery(GET_DASHBOARD_STATS, {
    variables: { organizationId: 'hospital-1' }
  });

  // Mutations
  const [createLocation] = useMutation(CREATE_LOCATION);
  const [updateLocation] = useMutation(UPDATE_LOCATION);
  const [deleteLocation] = useMutation(DELETE_LOCATION);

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
          description="Please login to access the manager dashboard."
          type="error"
          showIcon
        />
      </div>
    );
  }

  const activeShifts: Shift[] = activeShiftsData?.activeShifts || [];
  const allShifts: Shift[] = allShiftsData?.shifts || [];
  const locations: Location[] = locationsData?.locations || [];
  const stats: DashboardStats = statsData?.dashboardStats;

  // Table columns for active shifts
  const activeShiftsColumns = [
    {
      title: 'Staff Member',
      dataIndex: ['user', 'name'],
      key: 'userName',
    },
    {
      title: 'Email',
      dataIndex: ['user', 'email'],
      key: 'email',
    },
    {
      title: 'Location',
      dataIndex: ['location', 'name'],
      key: 'locationName',
    },
    {
      title: 'Clock In Time',
      dataIndex: 'clockInTime',
      key: 'clockInTime',
      render: (time: string) => new Date(time).toLocaleString(),
    },
    {
      title: 'Clock In Address',
      dataIndex: 'clockInAddress',
      key: 'clockInAddress',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'CLOCKED_IN' ? 'green' : 'blue'}>{status}</Tag>
      ),
    },
  ];

  // Table columns for shift history
  const shiftHistoryColumns = [
    {
      title: 'Staff Member',
      dataIndex: ['user', 'name'],
      key: 'userName',
    },
    {
      title: 'Location',
      dataIndex: ['location', 'name'],
      key: 'locationName',
    },
    {
      title: 'Clock In',
      dataIndex: 'clockInTime',
      key: 'clockInTime',
      render: (time: string) => new Date(time).toLocaleString(),
    },
    {
      title: 'Clock Out',
      dataIndex: 'clockOutTime',
      key: 'clockOutTime',
      render: (time?: string) => time ? new Date(time).toLocaleString() : 'Still active',
    },
    {
      title: 'Total Hours',
      dataIndex: 'totalHours',
      key: 'totalHours',
      render: (hours?: number) => hours ? `${hours.toFixed(2)}h` : '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'CLOCKED_IN' ? 'green' : 'blue'}>{status}</Tag>
      ),
    },
  ];

  // Table columns for locations
  const locationColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Latitude',
      dataIndex: 'latitude',
      key: 'latitude',
    },
    {
      title: 'Longitude',
      dataIndex: 'longitude',
      key: 'longitude',
    },
    {
      title: 'Radius (meters)',
      dataIndex: 'radiusMeters',
      key: 'radiusMeters',
    },
    {
      title: 'Organization',
      dataIndex: ['organization', 'name'],
      key: 'organizationName',
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Active' : 'Inactive'}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Location) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />}
            onClick={() => handleEditLocation(record)}
          />
          <Button 
            type="text" 
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteLocation(record.id)}
          />
        </Space>
      ),
    },
  ];

  const handleCreateLocation = async (values: any) => {
    try {
      await createLocation({
        variables: {
          input: {
            name: values.name,
            latitude: values.latitude,
            longitude: values.longitude,
            radiusMeters: values.radiusMeters || 2000,
            organizationId: 'hospital-1', // In real app, get from context
          }
        }
      });
      message.success('Location created successfully');
      setLocationModal(false);
      form.resetFields();
      refetchLocations();
    } catch (error: any) {
      message.error(error.message || 'Failed to create location');
    }
  };

  const handleEditLocation = (location: Location) => {
    setEditingLocation(location);
    form.setFieldsValue(location);
    setLocationModal(true);
  };

  const handleUpdateLocation = async (values: any) => {
    if (!editingLocation) return;
    
    try {
      await updateLocation({
        variables: {
          id: editingLocation.id,
          input: {
            name: values.name,
            latitude: values.latitude,
            longitude: values.longitude,
            radiusMeters: values.radiusMeters,
            isActive: values.isActive,
          }
        }
      });
      message.success('Location updated successfully');
      setLocationModal(false);
      setEditingLocation(null);
      form.resetFields();
      refetchLocations();
    } catch (error: any) {
      message.error(error.message || 'Failed to update location');
    }
  };

  const handleDeleteLocation = async (locationId: string) => {
    try {
      await deleteLocation({
        variables: { id: locationId }
      });
      message.success('Location deleted successfully');
      refetchLocations();
    } catch (error: any) {
      message.error(error.message || 'Failed to delete location');
    }
  };

  const renderDashboard = () => (
    <>
      {/* Statistics Cards */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Shifts"
              value={stats?.totalActiveShifts || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Daily Clock-ins"
              value={stats?.dailyClockIns || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Avg Daily Hours"
              value={stats?.avgDailyHours || 0}
              precision={2}
              suffix="hrs"
              prefix={<BarChartOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Locations"
              value={locations.length}
              prefix={<EnvironmentOutlined />}
              valueStyle={{ color: '#eb2f96' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Weekly Hours by Staff */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="Weekly Hours by Staff" loading={statsLoading}>
            <Table
              dataSource={stats?.weeklyHoursByStaff || []}
              columns={[
                {
                  title: 'Staff Name',
                  dataIndex: 'userName',
                  key: 'userName',
                },
                {
                  title: 'Total Hours (This Week)',
                  dataIndex: 'totalHours',
                  key: 'totalHours',
                  render: (hours: number) => `${hours.toFixed(2)}h`,
                },
              ]}
              rowKey="userId"
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'active-shifts':
        return (
          <Card title="Currently Clocked In Staff">
            <Table
              dataSource={activeShifts}
              columns={activeShiftsColumns}
              rowKey="id"
              loading={activeShiftsLoading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        );
      case 'shift-history':
        return (
          <Card title="All Shift History">
            <Table
              dataSource={allShifts}
              columns={shiftHistoryColumns}
              rowKey="id"
              loading={allShiftsLoading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        );
      case 'locations':
        return (
          <Card 
            title="Location Management" 
            extra={
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => setLocationModal(true)}
              >
                Add Location
              </Button>
            }
          >
            <Table
              dataSource={locations}
              columns={locationColumns}
              rowKey="id"
              loading={locationsLoading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <RoleBasedRouter>
      <Layout className="min-h-screen">
      <Header className="bg-white shadow-sm flex items-center justify-between px-6">
        <div className="flex items-center space-x-4">
          <Title level={3} className="m-0 text-primary-600">
            Manager Dashboard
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
          {/* Navigation Tabs */}
          <div className="mb-6">
            <Space size="middle">
              <Button 
                type={activeTab === 'dashboard' ? 'primary' : 'default'}
                onClick={() => setActiveTab('dashboard')}
              >
                Dashboard
              </Button>
              <Button 
                type={activeTab === 'active-shifts' ? 'primary' : 'default'}
                onClick={() => setActiveTab('active-shifts')}
              >
                Active Shifts
              </Button>
              <Button 
                type={activeTab === 'shift-history' ? 'primary' : 'default'}
                onClick={() => setActiveTab('shift-history')}
              >
                Shift History
              </Button>
              <Button 
                type={activeTab === 'locations' ? 'primary' : 'default'}
                onClick={() => setActiveTab('locations')}
              >
                Locations
              </Button>
            </Space>
          </div>

          {renderContent()}
        </div>
      </Content>

      {/* Location Modal */}
      <Modal
        title={editingLocation ? 'Edit Location' : 'Create New Location'}
        open={locationModal}
        onOk={() => form.submit()}
        onCancel={() => {
          setLocationModal(false);
          setEditingLocation(null);
          form.resetFields();
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={editingLocation ? handleUpdateLocation : handleCreateLocation}
        >
          <Form.Item
            name="name"
            label="Location Name"
            rules={[{ required: true, message: 'Please enter location name' }]}
          >
            <Input placeholder="e.g. Main Hospital Building" />
          </Form.Item>
          
          <Form.Item
            name="latitude"
            label="Latitude"
            rules={[{ required: true, message: 'Please enter latitude' }]}
          >
            <InputNumber 
              style={{ width: '100%' }} 
              precision={6}
              placeholder="e.g. 40.712800"
            />
          </Form.Item>
          
          <Form.Item
            name="longitude"
            label="Longitude"
            rules={[{ required: true, message: 'Please enter longitude' }]}
          >
            <InputNumber 
              style={{ width: '100%' }} 
              precision={6}
              placeholder="e.g. -74.006000"
            />
          </Form.Item>
          
          <Form.Item
            name="radiusMeters"
            label="Radius (meters)"
            initialValue={2000}
          >
            <InputNumber 
              style={{ width: '100%' }} 
              min={100}
              max={5000}
              placeholder="Default: 2000"
            />
          </Form.Item>

          {editingLocation && (
            <Form.Item
              name="isActive"
              label="Status"
              initialValue={true}
            >
              <Select>
                <Option value={true}>Active</Option>
                <Option value={false}>Inactive</Option>
              </Select>
            </Form.Item>
          )}
        </Form>
      </Modal>
      </Layout>
    </RoleBasedRouter>
  );
}

export default withPageAuthRequired(ManagerDashboard);
