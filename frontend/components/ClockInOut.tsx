'use client';

import React, { useState, useEffect } from 'react';
import { Button, Modal, Select, message, Input, Alert, Spin, Tag } from 'antd';
import { ClockCircleOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useQuery, useMutation } from '@apollo/client';
import { useApp } from '@/contexts/AppContext';
import { 
  GET_LOCATIONS, 
  GET_CURRENT_SHIFT, 
  CLOCK_IN, 
  CLOCK_OUT,
  VALIDATE_LOCATION 
} from '@/lib/graphql-operations';

const { Option } = Select;
const { TextArea } = Input;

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

interface CurrentShift {
  id: string;
  status: string;
  clockInTime: string;
  location: {
    id: string;
    name: string;
  };
  organization: {
    name: string;
  };
}

export const ClockInOut: React.FC = () => {
  const { state, getCurrentLocation, addNotification } = useApp();
  const [clockInModal, setClockInModal] = useState(false);
  const [clockOutModal, setClockOutModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [note, setNote] = useState('');
  const [isValidatingLocation, setIsValidatingLocation] = useState(false);

  // Queries
  const { data: locationsData, loading: locationsLoading, error: locationsError } = useQuery(GET_LOCATIONS, {
    errorPolicy: 'all'
  });
  const { data: currentShiftData, loading: currentShiftLoading, refetch: refetchCurrentShift, error: shiftError } = useQuery(GET_CURRENT_SHIFT, {
    errorPolicy: 'all'
  });

  // Mutations
  const [clockInMutation, { loading: clockingIn }] = useMutation(CLOCK_IN);
  const [clockOutMutation, { loading: clockingOut }] = useMutation(CLOCK_OUT);
  const { refetch: validateLocation } = useQuery(VALIDATE_LOCATION, { 
    skip: true,
    errorPolicy: 'all'
  });

  const currentShift: CurrentShift | null = currentShiftData?.currentShift;
  const locations: Location[] = locationsData?.locations?.filter((loc: Location) => loc.isActive) || [];
  const isCurrentlyClockedIn = currentShift?.status === 'CLOCKED_IN';

  // Get current location when opening clock in modal
  const handleOpenClockIn = () => {
    if (!state.currentLocation) {
      getCurrentLocation();
    }
    setClockInModal(true);
  };

  // Handle clock in
  const handleClockIn = async () => {
    if (!selectedLocation) {
      message.error('Please select a location');
      return;
    }

    if (!state.currentLocation) {
      message.error('Unable to get your current location. Please try again.');
      return;
    }

    try {
      setIsValidatingLocation(true);

      // First validate location
      const { data: validationData } = await validateLocation({
        input: {
          locationId: selectedLocation,
          latitude: state.currentLocation.latitude,
          longitude: state.currentLocation.longitude,
        }
      });

      if (!validationData?.validateLocation?.isValid) {
        message.error(validationData?.validateLocation?.message || 'You are not within the allowed area for this location');
        setIsValidatingLocation(false);
        return;
      }

      // Proceed with clock in
      await clockInMutation({
        variables: {
          input: {
            locationId: selectedLocation,
            latitude: state.currentLocation.latitude,
            longitude: state.currentLocation.longitude,
            address: 'Current Location', // You can implement reverse geocoding here
            note: note.trim() || undefined,
          }
        },
        refetchQueries: [GET_CURRENT_SHIFT],
      });

      message.success('Successfully clocked in!');
      addNotification('You have successfully clocked in');
      setClockInModal(false);
      setSelectedLocation('');
      setNote('');
      refetchCurrentShift();
    } catch (error: any) {
      console.error('Clock in error:', error);
      message.error(error?.message || 'Failed to clock in. Please try again.');
    } finally {
      setIsValidatingLocation(false);
    }
  };

  // Handle clock out
  const handleClockOut = async () => {
    if (!state.currentLocation) {
      message.error('Unable to get your current location. Please try again.');
      return;
    }

    try {
      await clockOutMutation({
        variables: {
          input: {
            latitude: state.currentLocation.latitude,
            longitude: state.currentLocation.longitude,
            address: 'Current Location', // You can implement reverse geocoding here
            note: note.trim() || undefined,
          }
        },
        refetchQueries: [GET_CURRENT_SHIFT],
      });

      message.success('Successfully clocked out!');
      addNotification('You have successfully clocked out');
      setClockOutModal(false);
      setNote('');
      refetchCurrentShift();
    } catch (error: any) {
      console.error('Clock out error:', error);
      message.error(error?.message || 'Failed to clock out. Please try again.');
    }
  };

  // Get current location when opening clock out modal
  const handleOpenClockOut = () => {
    if (!state.currentLocation) {
      getCurrentLocation();
    }
    setClockOutModal(true);
  };

  const formatShiftTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (currentShiftLoading || locationsLoading) {
    return <Spin size="small" />;
  }

  return (
    <div>
      {/* Current Status Display */}
      {isCurrentlyClockedIn && currentShift && (
        <Alert
          message={`Currently clocked in at ${currentShift.location.name}`}
          description={`Started at ${formatShiftTime(currentShift.clockInTime)} - ${currentShift.organization.name}`}
          type="info"
          showIcon
          className="mb-4"
        />
      )}

      {/* Action Buttons */}
      <div className="space-x-2">
        {!isCurrentlyClockedIn ? (
          <Button 
            type="primary"
            size="large"
            icon={<ClockCircleOutlined />}
            onClick={handleOpenClockIn}
            disabled={state.isLocationLoading || locations.length === 0}
            loading={state.isLocationLoading}
          >
            Clock In
          </Button>
        ) : (
          <Button 
            size="large" 
            onClick={handleOpenClockOut}
            disabled={state.isLocationLoading}
            loading={state.isLocationLoading}
          >
            Clock Out
          </Button>
        )}
      </div>

      {locations.length === 0 && (
        <Alert
          message="No locations available"
          description="Please contact your manager to set up work locations."
          type="warning"
          showIcon
          className="mt-4"
        />
      )}

      {state.locationError && (
        <Alert
          message="Location Error"
          description={state.locationError}
          type="error"
          showIcon
          className="mt-4"
        />
      )}

      {/* Clock In Modal */}
      <Modal
        title="Clock In"
        open={clockInModal}
        onOk={handleClockIn}
        onCancel={() => {
          setClockInModal(false);
          setSelectedLocation('');
          setNote('');
        }}
        confirmLoading={clockingIn || isValidatingLocation}
        disabled={!state.currentLocation}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Select Location *</label>
            <Select
              style={{ width: '100%' }}
              placeholder="Choose your work location"
              value={selectedLocation}
              onChange={setSelectedLocation}
              disabled={clockingIn || isValidatingLocation}
            >
              {locations.map(location => (
                <Option key={location.id} value={location.id}>
                  <div>
                    <div>{location.name}</div>
                    <small className="text-gray-500">{location.organization.name}</small>
                  </div>
                </Option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Location Status</label>
            <div className="flex items-center space-x-2">
              <EnvironmentOutlined />
              {state.currentLocation ? (
                <Tag color="success">Location Available</Tag>
              ) : (
                <Tag color="warning">Getting Location...</Tag>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Note (Optional)</label>
            <TextArea 
              rows={3}
              placeholder="Add a note about your shift..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={clockingIn || isValidatingLocation}
            />
          </div>

          {!state.currentLocation && (
            <Alert
              message="Location Required"
              description="We need your location to verify you're at the correct work site."
              type="warning"
              showIcon
            />
          )}
        </div>
      </Modal>

      {/* Clock Out Modal */}
      <Modal
        title="Clock Out"
        open={clockOutModal}
        onOk={handleClockOut}
        onCancel={() => {
          setClockOutModal(false);
          setNote('');
        }}
        confirmLoading={clockingOut}
        disabled={!state.currentLocation}
      >
        <div className="space-y-4">
          <div>
            <Alert
              message={`Clocking out from ${currentShift?.location.name}`}
              description={`Started at ${currentShift ? formatShiftTime(currentShift.clockInTime) : ''}`}
              type="info"
              showIcon
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Note (Optional)</label>
            <TextArea 
              rows={3}
              placeholder="Add a note about your shift completion..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={clockingOut}
            />
          </div>

          {!state.currentLocation && (
            <Alert
              message="Location Required"
              description="We need your location to complete the clock out process."
              type="warning"
              showIcon
            />
          )}
        </div>
      </Modal>
    </div>
  );
};
