import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Typography, Table, Tag, Tooltip, message, Tree, Checkbox } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { DownloadOutlined, CheckCircleOutlined, CloseCircleOutlined, SettingOutlined } from '@ant-design/icons'
import PageHeader from '../../components/PageHeader/PageHeader'
import { primaryButtonStyle } from '../../styles/theme'
import useLocalStorage from '../../hooks/useLocalStorage'
import './ChargingSessionsPage.css'

interface SessionErrorDetail {
    code: string
    info: string
}

interface ChargingSession {
    id: string
    sessionId: string
    date: string
    transactionId: string
    idTag: string
    transactionMode: 'auto_charge' | 'rfid' | 'mobile' | 'cms'
    chargingStation: string
    cpid: string
    chargerSerialNumber: string
    chargerMake: string
    chargerModel: string
    chargerType: 'AC' | 'DC'
    capacity: number // in kW
    sessionDuration: number // in minutes
    startSoC: number // percentage
    endSoC: number // percentage
    unitsConsumed: number // in kWh
    stopReason: 'user_stop' | 'emergency_stop' | 'ev_disconnected' | 'power_loss' | 'reboot' | 'remote' | 'unlock_command' | 'de_authorized' | 'energy_limit_reached' | 'time_limit_reached' | 'error'
    errors: SessionErrorDetail[]
    vehicleMake: string
    vehicleModel: string
}

interface DefaultFilters {
    reason: string[]
    error: string[]
}

function ChargingSessionsPage() {
    const navigate = useNavigate()
    const [activeFilters, setActiveFilters] = useState<Record<string, any>>({})
    
    // Default filter state management
    const [defaultFilters, setDefaultFilters] = useLocalStorage<DefaultFilters>('sessions-default-filters', {
        reason: ['ev_disconnected', 'error'], // Default: EVDisconnected and Other (error)
        error: ['has_error'] // Default: Has Error
    })
    
    // Apply default filters on component mount
    useEffect(() => {
        if (defaultFilters.reason.length > 0 || defaultFilters.error.length > 0) {
            const initialFilters: Record<string, any> = {}
            
            if (defaultFilters.reason.length > 0) {
                initialFilters.stopReason = defaultFilters.reason
            }
            
            if (defaultFilters.error.length > 0) {
                initialFilters.errors = defaultFilters.error
            }
            
            setActiveFilters(initialFilters)
        }
    }, [])
    
    // Helper function to set default filter
    const setAsDefaultFilter = (filterType: 'reason' | 'error', values: string[]) => {
        const newDefaultFilters = { ...defaultFilters }
        newDefaultFilters[filterType] = values
        setDefaultFilters(newDefaultFilters)
        
        const isUpdate = defaultFilters[filterType].length > 0
        message.success(isUpdate ? 'Default filter updated successfully.' : 'Default filter saved successfully.')
    }
    
    // Helper function to reset to default
    const resetToDefault = () => {
        const resetFilters: Record<string, any> = {}
        
        if (defaultFilters.reason.length > 0) {
            resetFilters.stopReason = defaultFilters.reason
        }
        
        if (defaultFilters.error.length > 0) {
            resetFilters.errors = defaultFilters.error
        }
        
        setActiveFilters(resetFilters)
        message.success('Default filter applied.')
    }
    
    // Helper function to clear all filters
    const clearAllFilters = () => {
        setActiveFilters({})
        message.success('All filters cleared.')
    }

    // Mock data for charging sessions
    const mockSessions: ChargingSession[] = [
        {
            id: '1',
            sessionId: 'CS001',
            date: '2024-01-15T10:30:00Z',
            transactionId: 'TXN001',
            idTag: 'CARD001',
            transactionMode: 'auto_charge',
            chargingStation: 'Ornate Restaurant Station',
            cpid: 'CPID001_1',
            chargerSerialNumber: 'SN001234',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 150,
            sessionDuration: 75,
            startSoC: 20,
            endSoC: 85,
            unitsConsumed: 45.5,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Tesla',
            vehicleModel: 'Model 3'
        },
        {
            id: '2',
            sessionId: 'CS002',
            date: '2024-01-15T12:00:00Z',
            transactionId: 'TXN002',
            idTag: 'CARD002',
            transactionMode: 'rfid',
            chargingStation: 'The Gateway Station',
            cpid: 'CPID002_2',
            chargerSerialNumber: 'SN002345',
            chargerMake: 'Evgo',
            chargerModel: 'Fast Charger Pro',
            chargerType: 'AC',
            capacity: 22,
            sessionDuration: 45,
            startSoC: 15,
            endSoC: 65,
            unitsConsumed: 28.3,
            stopReason: 'energy_limit_reached',
            errors: [],
            vehicleMake: 'Nissan',
            vehicleModel: 'Leaf'
        },
        {
            id: '3',
            sessionId: 'CS003',
            date: '2024-01-15T14:20:00Z',
            transactionId: 'TXN003',
            idTag: 'CARD003',
            transactionMode: 'mobile',
            chargingStation: 'E Square Mall Station',
            cpid: 'CPID003_1',
            chargerSerialNumber: 'SN003456',
            chargerMake: 'ABB',
            chargerModel: 'Terra 184',
            chargerType: 'DC',
            capacity: 50,
            sessionDuration: 30,
            startSoC: 25,
            endSoC: 55,
            unitsConsumed: 15.2,
            stopReason: 'error',
            errors: [
                { code: 'COMM_TIMEOUT', info: 'Communication timeout' },
                { code: 'VOLT_FLUCT', info: 'Voltage fluctuation' }
            ],
            vehicleMake: 'BMW',
            vehicleModel: 'i3'
        },
        {
            id: '4',
            sessionId: 'CS004',
            date: '2024-01-15T09:15:00Z',
            transactionId: 'TXN004',
            idTag: 'CARD004',
            transactionMode: 'cms',
            chargingStation: 'M.M Cooks Restaurant',
            cpid: 'CPID004_3',
            chargerSerialNumber: 'SN004567',
            chargerMake: 'Chargepoint',
            chargerModel: 'Express 250',
            chargerType: 'AC',
            capacity: 7.4,
            sessionDuration: 15,
            startSoC: 30,
            endSoC: 45,
            unitsConsumed: 5.8,
            stopReason: 'ev_disconnected',
            errors: [],
            vehicleMake: 'Chevrolet',
            vehicleModel: 'Bolt'
        },
        {
            id: '5',
            sessionId: 'CS005',
            date: '2024-01-15T16:00:00Z',
            transactionId: 'TXN005',
            idTag: 'CARD005',
            transactionMode: 'auto_charge',
            chargingStation: 'Airport Station',
            cpid: 'CPID005_2',
            chargerSerialNumber: 'SN005678',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 320,
            sessionDuration: 0,
            startSoC: 0,
            endSoC: 0,
            unitsConsumed: 0,
            stopReason: 'emergency_stop',
            errors: [
                { code: 'EMERGENCY_STOP', info: 'Emergency stop activated' },
                { code: 'SYS_FAULT', info: 'System fault detected' }
            ],
            vehicleMake: 'Audi',
            vehicleModel: 'e-tron'
        },
        {
            id: '6',
            sessionId: 'CS006',
            date: '2024-01-15T08:20:00Z',
            transactionId: 'TXN006',
            idTag: 'CARD006',
            transactionMode: 'rfid',
            chargingStation: 'Ornate Restaurant Station',
            cpid: 'CPID001_2',
            chargerSerialNumber: 'SN001235',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 150,
            sessionDuration: 120,
            startSoC: 10,
            endSoC: 90,
            unitsConsumed: 68.2,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Tesla',
            vehicleModel: 'Model S'
        },
        {
            id: '7',
            sessionId: 'CS007',
            date: '2024-01-15T11:45:00Z',
            transactionId: 'TXN007',
            idTag: 'CARD007',
            transactionMode: 'mobile',
            chargingStation: 'The Gateway Station',
            cpid: 'CPID002_1',
            chargerSerialNumber: 'SN002346',
            chargerMake: 'Evgo',
            chargerModel: 'Fast Charger Pro',
            chargerType: 'AC',
            capacity: 22,
            sessionDuration: 60,
            startSoC: 35,
            endSoC: 80,
            unitsConsumed: 32.1,
            stopReason: 'time_limit_reached',
            errors: [],
            vehicleMake: 'Ford',
            vehicleModel: 'Mustang Mach-E'
        },
        {
            id: '8',
            sessionId: 'CS008',
            date: '2024-01-15T13:30:00Z',
            transactionId: 'TXN008',
            idTag: 'CARD008',
            transactionMode: 'auto_charge',
            chargingStation: 'E Square Mall Station',
            cpid: 'CPID003_2',
            chargerSerialNumber: 'SN003457',
            chargerMake: 'ABB',
            chargerModel: 'Terra 184',
            chargerType: 'DC',
            capacity: 50,
            sessionDuration: 25,
            startSoC: 40,
            endSoC: 65,
            unitsConsumed: 12.8,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Volkswagen',
            vehicleModel: 'ID.4'
        },
        {
            id: '9',
            sessionId: 'CS009',
            date: '2024-01-15T15:10:00Z',
            transactionId: 'TXN009',
            idTag: 'CARD009',
            transactionMode: 'cms',
            chargingStation: 'M.M Cooks Restaurant',
            cpid: 'CPID004_1',
            chargerSerialNumber: 'SN004568',
            chargerMake: 'Chargepoint',
            chargerModel: 'Express 250',
            chargerType: 'AC',
            capacity: 7.4,
            sessionDuration: 45,
            startSoC: 25,
            endSoC: 60,
            unitsConsumed: 8.9,
            stopReason: 'energy_limit_reached',
            errors: [],
            vehicleMake: 'Hyundai',
            vehicleModel: 'Kona Electric'
        },
        {
            id: '10',
            sessionId: 'CS010',
            date: '2024-01-15T17:20:00Z',
            transactionId: 'TXN010',
            idTag: 'CARD010',
            transactionMode: 'rfid',
            chargingStation: 'Airport Station',
            cpid: 'CPID005_2',
            chargerSerialNumber: 'SN005679',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 320,
            sessionDuration: 90,
            startSoC: 5,
            endSoC: 95,
            unitsConsumed: 72.5,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Tesla',
            vehicleModel: 'Model X'
        },
        {
            id: '11',
            sessionId: 'CS011',
            date: '2024-01-15T07:15:00Z',
            transactionId: 'TXN011',
            idTag: 'CARD011',
            transactionMode: 'mobile',
            chargingStation: 'Ornate Restaurant Station',
            cpid: 'CPID001_3',
            chargerSerialNumber: 'SN001236',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 150,
            sessionDuration: 35,
            startSoC: 20,
            endSoC: 50,
            unitsConsumed: 18.7,
            stopReason: 'ev_disconnected',
            errors: [
                { code: 'EV_DISCONNECT', info: 'Unexpected disconnection' }
            ],
            vehicleMake: 'Kia',
            vehicleModel: 'EV6'
        },
        {
            id: '12',
            sessionId: 'CS012',
            date: '2024-01-15T10:00:00Z',
            transactionId: 'TXN012',
            idTag: 'CARD012',
            transactionMode: 'auto_charge',
            chargingStation: 'The Gateway Station',
            cpid: 'CPID002_3',
            chargerSerialNumber: 'SN002347',
            chargerMake: 'Evgo',
            chargerModel: 'Fast Charger Pro',
            chargerType: 'AC',
            capacity: 22,
            sessionDuration: 80,
            startSoC: 15,
            endSoC: 75,
            unitsConsumed: 35.4,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Polestar',
            vehicleModel: '2'
        },
        {
            id: '13',
            sessionId: 'CS013',
            date: '2024-01-15T12:30:00Z',
            transactionId: 'TXN013',
            idTag: 'CARD013',
            transactionMode: 'rfid',
            chargingStation: 'E Square Mall Station',
            cpid: 'CPID003_3',
            chargerSerialNumber: 'SN003458',
            chargerMake: 'ABB',
            chargerModel: 'Terra 184',
            chargerType: 'DC',
            capacity: 50,
            sessionDuration: 55,
            startSoC: 30,
            endSoC: 70,
            unitsConsumed: 22.1,
            stopReason: 'energy_limit_reached',
            errors: [],
            vehicleMake: 'Rivian',
            vehicleModel: 'R1T'
        },
        {
            id: '14',
            sessionId: 'CS014',
            date: '2024-01-15T14:45:00Z',
            transactionId: 'TXN014',
            idTag: 'CARD014',
            transactionMode: 'cms',
            chargingStation: 'M.M Cooks Restaurant',
            cpid: 'CPID004_2',
            chargerSerialNumber: 'SN004569',
            chargerMake: 'Chargepoint',
            chargerModel: 'Express 250',
            chargerType: 'AC',
            capacity: 7.4,
            sessionDuration: 20,
            startSoC: 40,
            endSoC: 55,
            unitsConsumed: 4.2,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Lucid',
            vehicleModel: 'Air'
        },
        {
            id: '15',
            sessionId: 'CS015',
            date: '2024-01-15T16:15:00Z',
            transactionId: 'TXN015',
            idTag: 'CARD015',
            transactionMode: 'mobile',
            chargingStation: 'Airport Station',
            cpid: 'CPID005_3',
            chargerSerialNumber: 'SN005680',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 320,
            sessionDuration: 65,
            startSoC: 10,
            endSoC: 85,
            unitsConsumed: 58.3,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Mercedes-Benz',
            vehicleModel: 'EQS'
        },
        {
            id: '16',
            sessionId: 'CS016',
            date: '2024-01-15T08:45:00Z',
            transactionId: 'TXN016',
            idTag: 'CARD016',
            transactionMode: 'auto_charge',
            chargingStation: 'Ornate Restaurant Station',
            cpid: 'CPID001_4',
            chargerSerialNumber: 'SN001237',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 150,
            sessionDuration: 100,
            startSoC: 5,
            endSoC: 95,
            unitsConsumed: 67.8,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Porsche',
            vehicleModel: 'Taycan'
        },
        {
            id: '17',
            sessionId: 'CS017',
            date: '2024-01-15T11:20:00Z',
            transactionId: 'TXN017',
            idTag: 'CARD017',
            transactionMode: 'rfid',
            chargingStation: 'The Gateway Station',
            cpid: 'CPID002_4',
            chargerSerialNumber: 'SN002348',
            chargerMake: 'Evgo',
            chargerModel: 'Fast Charger Pro',
            chargerType: 'AC',
            capacity: 22,
            sessionDuration: 40,
            startSoC: 25,
            endSoC: 60,
            unitsConsumed: 19.8,
            stopReason: 'time_limit_reached',
            errors: [],
            vehicleMake: 'Audi',
            vehicleModel: 'Q4 e-tron'
        },
        {
            id: '18',
            sessionId: 'CS018',
            date: '2024-01-15T13:55:00Z',
            transactionId: 'TXN018',
            idTag: 'CARD018',
            transactionMode: 'mobile',
            chargingStation: 'E Square Mall Station',
            cpid: 'CPID003_4',
            chargerSerialNumber: 'SN003459',
            chargerMake: 'ABB',
            chargerModel: 'Terra 184',
            chargerType: 'DC',
            capacity: 50,
            sessionDuration: 70,
            startSoC: 20,
            endSoC: 80,
            unitsConsumed: 28.5,
            stopReason: 'energy_limit_reached',
            errors: [],
            vehicleMake: 'BMW',
            vehicleModel: 'i4'
        },
        {
            id: '19',
            sessionId: 'CS019',
            date: '2024-01-15T15:30:00Z',
            transactionId: 'TXN019',
            idTag: 'CARD019',
            transactionMode: 'cms',
            chargingStation: 'M.M Cooks Restaurant',
            cpid: 'CPID004_4',
            chargerSerialNumber: 'SN004570',
            chargerMake: 'Chargepoint',
            chargerModel: 'Express 250',
            chargerType: 'AC',
            capacity: 7.4,
            sessionDuration: 30,
            startSoC: 35,
            endSoC: 55,
            unitsConsumed: 6.1,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Volvo',
            vehicleModel: 'XC40 Recharge'
        },
        {
            id: '20',
            sessionId: 'CS020',
            date: '2024-01-15T17:50:00Z',
            transactionId: 'TXN020',
            idTag: 'CARD020',
            transactionMode: 'auto_charge',
            chargingStation: 'Airport Station',
            cpid: 'CPID005_4',
            chargerSerialNumber: 'SN005681',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 320,
            sessionDuration: 85,
            startSoC: 8,
            endSoC: 92,
            unitsConsumed: 69.2,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Tesla',
            vehicleModel: 'Cybertruck'
        },
        {
            id: '21',
            sessionId: 'CS021',
            date: '2024-01-15T09:05:00Z',
            transactionId: 'TXN021',
            idTag: 'CARD021',
            transactionMode: 'rfid',
            chargingStation: 'Ornate Restaurant Station',
            cpid: 'CPID001_5',
            chargerSerialNumber: 'SN001238',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 150,
            sessionDuration: 50,
            startSoC: 30,
            endSoC: 70,
            unitsConsumed: 25.3,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Jaguar',
            vehicleModel: 'I-Pace'
        },
        {
            id: '22',
            sessionId: 'CS022',
            date: '2024-01-15T11:40:00Z',
            transactionId: 'TXN022',
            idTag: 'CARD022',
            transactionMode: 'mobile',
            chargingStation: 'The Gateway Station',
            cpid: 'CPID002_5',
            chargerSerialNumber: 'SN002349',
            chargerMake: 'Evgo',
            chargerModel: 'Fast Charger Pro',
            chargerType: 'AC',
            capacity: 22,
            sessionDuration: 95,
            startSoC: 10,
            endSoC: 85,
            unitsConsumed: 42.7,
            stopReason: 'energy_limit_reached',
            errors: [],
            vehicleMake: 'Genesis',
            vehicleModel: 'GV60'
        },
        {
            id: '23',
            sessionId: 'CS023',
            date: '2024-01-15T14:10:00Z',
            transactionId: 'TXN023',
            idTag: 'CARD023',
            transactionMode: 'auto_charge',
            chargingStation: 'E Square Mall Station',
            cpid: 'CPID003_5',
            chargerSerialNumber: 'SN003460',
            chargerMake: 'ABB',
            chargerModel: 'Terra 184',
            chargerType: 'DC',
            capacity: 50,
            sessionDuration: 25,
            startSoC: 45,
            endSoC: 65,
            unitsConsumed: 10.8,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Mini',
            vehicleModel: 'Cooper SE'
        },
        {
            id: '24',
            sessionId: 'CS024',
            date: '2024-01-15T16:25:00Z',
            transactionId: 'TXN024',
            idTag: 'CARD024',
            transactionMode: 'cms',
            chargingStation: 'M.M Cooks Restaurant',
            cpid: 'CPID004_5',
            chargerSerialNumber: 'SN004571',
            chargerMake: 'Chargepoint',
            chargerModel: 'Express 250',
            chargerType: 'AC',
            capacity: 7.4,
            sessionDuration: 55,
            startSoC: 20,
            endSoC: 70,
            unitsConsumed: 11.2,
            stopReason: 'time_limit_reached',
            errors: [],
            vehicleMake: 'Fiat',
            vehicleModel: '500e'
        },
        {
            id: '25',
            sessionId: 'CS025',
            date: '2024-01-15T18:15:00Z',
            transactionId: 'TXN025',
            idTag: 'CARD025',
            transactionMode: 'rfid',
            chargingStation: 'Airport Station',
            cpid: 'CPID005_5',
            chargerSerialNumber: 'SN005682',
            chargerMake: 'Tesla',
            chargerModel: 'Supercharger V3',
            chargerType: 'DC',
            capacity: 320,
            sessionDuration: 110,
            startSoC: 5,
            endSoC: 98,
            unitsConsumed: 78.9,
            stopReason: 'user_stop',
            errors: [],
            vehicleMake: 'Bentley',
            vehicleModel: 'Flying Spur'
        }
    ]

    const sessions = mockSessions

    // Table columns with filters
    const columns: ColumnsType<ChargingSession> = [
        {
            title: 'Session',
            dataIndex: 'sessionId',
            key: 'sessionId',
            sorter: (a, b) => a.sessionId.localeCompare(b.sessionId),
            render: (text) => <span className="session-id">{text}</span>,
            filters: [
                { text: 'CS001', value: 'CS001' },
                { text: 'CS002', value: 'CS002' },
                { text: 'CS003', value: 'CS003' },
                { text: 'CS004', value: 'CS004' },
                { text: 'CS005', value: 'CS005' },
                { text: 'CS006', value: 'CS006' },
                { text: 'CS007', value: 'CS007' },
                { text: 'CS008', value: 'CS008' },
                { text: 'CS009', value: 'CS009' },
                { text: 'CS010', value: 'CS010' },
                { text: 'CS011', value: 'CS011' },
                { text: 'CS012', value: 'CS012' },
                { text: 'CS013', value: 'CS013' },
                { text: 'CS014', value: 'CS014' },
                { text: 'CS015', value: 'CS015' },
                { text: 'CS016', value: 'CS016' },
                { text: 'CS017', value: 'CS017' },
                { text: 'CS018', value: 'CS018' },
                { text: 'CS019', value: 'CS019' },
                { text: 'CS020', value: 'CS020' },
                { text: 'CS021', value: 'CS021' },
                { text: 'CS022', value: 'CS022' },
                { text: 'CS023', value: 'CS023' },
                { text: 'CS024', value: 'CS024' },
                { text: 'CS025', value: 'CS025' }
            ],
            onFilter: (value, record) => record.sessionId.includes(value as string)
        },
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            sorter: (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
            render: (text) => new Date(text).toLocaleDateString(),
            filters: [
                { text: 'Today', value: 'today' },
                { text: 'Yesterday', value: 'yesterday' },
                { text: 'This Week', value: 'this_week' }
            ],
            onFilter: (value, record) => {
                const date = new Date(record.date)
                const today = new Date()
                switch (value) {
                    case 'today':
                        return date.toDateString() === today.toDateString()
                    case 'yesterday':
                        const yesterday = new Date(today)
                        yesterday.setDate(yesterday.getDate() - 1)
                        return date.toDateString() === yesterday.toDateString()
                    default:
                        return true
                }
            }
        },
        {
            title: 'Txn ID',
            dataIndex: 'transactionId',
            key: 'transactionId',
            sorter: (a, b) => a.transactionId.localeCompare(b.transactionId),
            render: (text) => <span className="transaction-id">{text}</span>
        },
        {
            title: 'ID Tag',
            dataIndex: 'idTag',
            key: 'idTag',
            sorter: (a, b) => a.idTag.localeCompare(b.idTag),
            render: (text) => <span className="id-tag">{text}</span>
        },
        {
            title: 'Mode',
            dataIndex: 'transactionMode',
            key: 'transactionMode',
            sorter: (a, b) => a.transactionMode.localeCompare(b.transactionMode),
            render: (text) => {
                const modeConfig = {
                    auto_charge: { color: 'blue', text: 'Auto Charge' },
                    rfid: { color: 'green', text: 'RFID' },
                    mobile: { color: 'orange', text: 'Mobile' },
                    cms: { color: 'purple', text: 'CMS' }
                }
                const config = modeConfig[text as keyof typeof modeConfig]
                return <Tag color={config.color}>{config.text}</Tag>
            },
            filters: [
                { text: 'Auto Charge', value: 'auto_charge' },
                { text: 'RFID', value: 'rfid' },
                { text: 'Mobile', value: 'mobile' },
                { text: 'CMS', value: 'cms' }
            ],
            onFilter: (value, record) => record.transactionMode === value
        },
        {
            title: 'Station / CPID',
            key: 'station',
            render: (_, record) => (
                <div>
                    <div className="station-name">{record.chargingStation}</div>
                    <div className="cpid">{record.cpid}</div>
                </div>
            ),
            filterMode: 'tree' as const,
            filterSearch: true,
            filters: [
                {
                    text: 'Ornate Restaurant Station',
                    value: 'Ornate Restaurant Station',
                    children: [
                        {
                            text: 'CPID001',
                            value: 'CPID001',
                            children: [
                                { text: 'Connector 1', value: 'CPID001_1' }
                            ]
                        }
                    ]
                },
                {
                    text: 'The Gateway Station',
                    value: 'The Gateway Station',
                    children: [
                        {
                            text: 'CPID002',
                            value: 'CPID002',
                            children: [
                                { text: 'Connector 2', value: 'CPID002_2' }
                            ]
                        }
                    ]
                },
                {
                    text: 'E Square Mall Station',
                    value: 'E Square Mall Station',
                    children: [
                        {
                            text: 'CPID003',
                            value: 'CPID003',
                            children: [
                                { text: 'Connector 1', value: 'CPID003_1' }
                            ]
                        }
                    ]
                },
                {
                    text: 'M.M Cooks Restaurant',
                    value: 'M.M Cooks Restaurant',
                    children: [
                        {
                            text: 'CPID004',
                            value: 'CPID004',
                            children: [
                                { text: 'Connector 3', value: 'CPID004_3' }
                            ]
                        }
                    ]
                },
                {
                    text: 'Airport Station',
                    value: 'Airport Station',
                    children: [
                        {
                            text: 'CPID005',
                            value: 'CPID005',
                            children: [
                                { text: 'Connector 1', value: 'CPID005_1' }
                            ]
                        }
                    ]
                }
            ],
            onFilter: (value, record) => {
                // Check if the value matches station name, charger ID, or connector ID
                return record.chargingStation === value ||
                    record.cpid.startsWith(value as string) ||
                    record.cpid === value
            }
        },
        {
            title: 'Charger',
            key: 'charger',
            render: (_, record) => (
                <div>
                    <div>
                        <Typography.Link
                            className="serial-number"
                            style={{ padding: 0, height: 'auto', color: '#E23151' }}
                            onClick={() => navigate(`/serial-numbers/${record.chargerSerialNumber}`)}
                        >
                            {record.chargerSerialNumber}
                        </Typography.Link>
                    </div>
                    <div className="make-model">{record.chargerMake} {record.chargerModel}</div>
                </div>
            ),
            filterMode: 'tree' as const,
            filterSearch: true,
            filters: [
                {
                    text: 'Tesla',
                    value: 'Tesla',
                    children: [
                        { text: 'Supercharger V3', value: 'Tesla Supercharger V3' }
                    ]
                },
                {
                    text: 'Evgo',
                    value: 'Evgo',
                    children: [
                        { text: 'Fast Charger Pro', value: 'Evgo Fast Charger Pro' }
                    ]
                },
                {
                    text: 'ABB',
                    value: 'ABB',
                    children: [
                        { text: 'Terra 184', value: 'ABB Terra 184' }
                    ]
                },
                {
                    text: 'Chargepoint',
                    value: 'Chargepoint',
                    children: [
                        { text: 'Express 250', value: 'Chargepoint Express 250' }
                    ]
                },
                {
                    text: 'Schneider Electric',
                    value: 'Schneider Electric',
                    children: [
                        { text: 'EVlink Charging Station', value: 'Schneider Electric EVlink Charging Station' }
                    ]
                }
            ],
            onFilter: (value, record) => {
                // Check if the value matches make or make+model combination
                return record.chargerMake === value ||
                    `${record.chargerMake} ${record.chargerModel}` === value
            }
        },
        {
            title: 'Type / kW',
            key: 'typeCapacity',
            render: (_, record) => (
                <div>
                    <div className="charger-type">{record.chargerType}</div>
                    <div className="capacity">{record.capacity} kW</div>
                </div>
            ),
            filterMode: 'tree' as const,
            filterSearch: true,
            filters: [
                {
                    text: 'AC',
                    value: 'AC',
                    children: [
                        { text: '3.3 kW', value: 'AC_3.3' },
                        { text: '7.4 kW', value: 'AC_7.4' },
                        { text: '11 kW', value: 'AC_11' },
                        { text: '22 kW', value: 'AC_22' },
                        { text: '43 kW', value: 'AC_43' }
                    ]
                },
                {
                    text: 'DC',
                    value: 'DC',
                    children: [
                        { text: '25 kW', value: 'DC_25' },
                        { text: '50 kW', value: 'DC_50' },
                        { text: '60 kW', value: 'DC_60' },
                        { text: '120 kW', value: 'DC_120' },
                        { text: '150 kW', value: 'DC_150' },
                        { text: '180 kW', value: 'DC_180' },
                        { text: '250 kW', value: 'DC_250' },
                        { text: '320 kW', value: 'DC_320' }
                    ]
                }
            ],
            onFilter: (value, record) => {
                // Check if the value matches AC/DC type or specific capacity
                if (value === 'AC') {
                    return record.capacity <= 43 // AC chargers typically up to 43 kW
                } else if (value === 'DC') {
                    return record.capacity > 43 // DC chargers typically above 43 kW
                } else {
                    // Check for specific capacity match
                    const [, capacity] = (value as string).split('_')
                    return record.capacity === parseFloat(capacity)
                }
            }
        },
        {
            title: 'Duration',
            dataIndex: 'sessionDuration',
            key: 'sessionDuration',
            sorter: (a, b) => a.sessionDuration - b.sessionDuration,
            render: (duration, record) => {
                const startTime = new Date(record.date)
                const endTime = new Date(startTime.getTime() + (record.sessionDuration * 60 * 1000))

                const tooltipContent = (
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                            <div style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                backgroundColor: '#52c41a',
                                marginRight: '8px'
                            }}></div>
                            <span>Start: {startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                backgroundColor: '#ff4d4f',
                                marginRight: '8px'
                            }}></div>
                            <span>End: {endTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}</span>
                        </div>
                    </div>
                )

                return (
                    <Tooltip title={tooltipContent} placement="top">
                        <span style={{ cursor: 'pointer' }}>{duration} min</span>
                    </Tooltip>
                )
            }
        },
        {
            title: 'SoC',
            key: 'soc',
            render: (_, record) => (
                <div>
                    <div className="soc-range">{record.startSoC}% → {record.endSoC}%</div>
                    <div className="soc-gain">+{record.endSoC - record.startSoC}%</div>
                </div>
            )
        },
        {
            title: 'kWh',
            dataIndex: 'unitsConsumed',
            key: 'unitsConsumed',
            sorter: (a, b) => a.unitsConsumed - b.unitsConsumed,
            render: (units) => `${units.toFixed(1)} kWh`
        },
        {
            title: 'Reason',
            dataIndex: 'stopReason',
            key: 'stopReason',
            render: (reason) => {
                const reasonConfig = {
                    user_stop: { color: 'success', icon: <CheckCircleOutlined />, text: 'User Stop' },
                    emergency_stop: { color: 'error', icon: <CloseCircleOutlined />, text: 'Emergency Stop' },
                    ev_disconnected: { color: 'error', icon: <CloseCircleOutlined />, text: 'EV Disconnected' },
                    power_loss: { color: 'error', icon: <CloseCircleOutlined />, text: 'Power Loss' },
                    reboot: { color: 'error', icon: <CloseCircleOutlined />, text: 'Reboot' },
                    remote: { color: 'success', icon: <CheckCircleOutlined />, text: 'Remote' },
                    unlock_command: { color: 'success', icon: <CheckCircleOutlined />, text: 'Unlock Command' },
                    de_authorized: { color: 'error', icon: <CloseCircleOutlined />, text: 'De-authorized' },
                    energy_limit_reached: { color: 'success', icon: <CheckCircleOutlined />, text: 'Energy Limit' },
                    time_limit_reached: { color: 'error', icon: <CloseCircleOutlined />, text: 'Time Limit' },
                    error: { color: 'error', icon: <CloseCircleOutlined />, text: 'Error' }
                }
                const config = reasonConfig[reason as keyof typeof reasonConfig]
                return (
                    <Tag color={config.color} icon={config.icon}>
                        {config.text}
                    </Tag>
                )
            },
            filterMode: 'tree' as const,
            filterSearch: true,
            onFilter: (value, record) => {
                // Check if the value matches a category or specific reason
                if (value === 'negative') {
                    const negativeReasons = ['emergency_stop', 'power_loss', 'ev_disconnected', 'reboot', 'de_authorized', 'time_limit_reached', 'error']
                    return negativeReasons.includes(record.stopReason)
                } else if (value === 'positive') {
                    const positiveReasons = ['user_stop', 'energy_limit_reached', 'remote', 'unlock_command']
                    return positiveReasons.includes(record.stopReason)
                } else {
                    // Check for specific reason match
                    return record.stopReason === value
                }
            },
            filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => {
                const treeData = [
                    {
                        title: 'Negative', key: 'negative', selectable: false, children: [
                            { title: 'Emergency Stop', key: 'emergency_stop' },
                            { title: 'Power Loss', key: 'power_loss' },
                            { title: 'EV Disconnected', key: 'ev_disconnected' },
                            { title: 'Reboot', key: 'reboot' },
                            { title: 'De-authorized', key: 'de_authorized' },
                            { title: 'Time Limit', key: 'time_limit_reached' },
                            { title: 'Error', key: 'error' }
                        ]
                    },
                    {
                        title: 'Positive', key: 'positive', selectable: false, children: [
                            { title: 'User Stop', key: 'user_stop' },
                            { title: 'Energy Limit', key: 'energy_limit_reached' },
                            { title: 'Remote', key: 'remote' },
                            { title: 'Unlock Command', key: 'unlock_command' }
                        ]
                    }
                ]
                return (
                    <div style={{ padding: 8, minWidth: 220 }}>
                        <div style={{ maxHeight: 240, overflow: 'auto', marginBottom: 8 }}>
                            <Tree
                                checkable
                                selectable={false}
                                defaultExpandAll
                                checkedKeys={(selectedKeys as string[]) || []}
                                onCheck={(keys) => setSelectedKeys(keys as string[])}
                                treeData={treeData}
                            />
                        </div>
                        <div className="filter-dropdown-actions" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
                            <Button
                                type="primary"
                                size="small"
                                icon={<SettingOutlined />}
                                onClick={() => {
                                    setAsDefaultFilter('reason', (selectedKeys as string[]) || [])
                                    confirm()
                                }}
                            >
                                Set as Default
                            </Button>
                            <Button
                                size="small"
                                onClick={() => {
                                    resetToDefault()
                                    confirm()
                                }}
                            >
                                Reset
                            </Button>
                            <Button
                                size="small"
                                onClick={() => {
                                    clearAllFilters()
                                    clearFilters?.()
                                    confirm()
                                }}
                            >
                                Clear
                            </Button>
                        </div>
                    </div>
                )
            }
        },
        {
            title: 'Errors',
            dataIndex: 'errors',
            key: 'errors',
            render: (errors: SessionErrorDetail[]) => {
                if (!errors || errors.length === 0) {
                    return <span className="no-errors">No Error</span>
                }

                const first = errors[0]
                const tooltipContent = (
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
                            Error Details:
                        </div>
                        {errors.map((err: SessionErrorDetail, index: number) => (
                            <div key={index} style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                marginBottom: '4px',
                                fontSize: '12px'
                            }}>
                                <span style={{
                                    color: '#ff4d4f',
                                    marginRight: '6px',
                                    fontSize: '10px',
                                    lineHeight: '1.2'
                                }}>•</span>
                                <span>[{err.code}]: {err.info}</span>
                            </div>
                        ))}
                    </div>
                )

                return (
                    <Tooltip title={tooltipContent} placement="top">
                        <span style={{ cursor: 'pointer', color: '#ff4d4f' }}>[{first.code}]: {first.info}</span>
                    </Tooltip>
                )
            },
            onFilter: (value, record) => {
                if (value === 'no_error') return record.errors.length === 0
                if (value === 'has_error') return record.errors.length > 0
                // Check for specific error code
                return record.errors.some(e => e.code === value)
            },
            filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => {
                // Get unique error codes from all sessions
                const uniqueErrorCodes = React.useMemo(() => {
                    const codes = new Set<string>()
                    sessions.forEach(s => s.errors.forEach(e => codes.add(e.code)))
                    return Array.from(codes).sort()
                }, [sessions])

                const treeData = [
                    { title: 'No Error', key: 'no_error' },
                    {
                        title: 'Has Error',
                        key: 'has_error',
                        selectable: false,
                        children: uniqueErrorCodes.map(code => ({ title: code, key: code }))
                    }
                ]

                return (
                    <div style={{ padding: 8, minWidth: 220 }}>
                        <div style={{ maxHeight: 240, overflow: 'auto', marginBottom: 8 }}>
                            <Tree
                                checkable
                                selectable={false}
                                defaultExpandAll
                                checkedKeys={(selectedKeys as string[]) || []}
                                onCheck={(keys) => setSelectedKeys(keys as string[])}
                                treeData={treeData}
                            />
                        </div>
                        <div className="filter-dropdown-actions" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
                            <Button
                                type="primary"
                                size="small"
                                icon={<SettingOutlined />}
                                onClick={() => {
                                    setAsDefaultFilter('error', (selectedKeys as string[]) || [])
                                    confirm()
                                }}
                            >
                                Set as Default
                            </Button>
                            <Button
                                size="small"
                                onClick={() => {
                                    resetToDefault()
                                    confirm()
                                }}
                            >
                                Reset
                            </Button>
                            <Button
                                size="small"
                                onClick={() => {
                                    clearAllFilters()
                                    clearFilters?.()
                                    confirm()
                                }}
                            >
                                Clear
                            </Button>
                        </div>
                    </div>
                )
            }
        },
        {
            title: 'Vehicle',
            key: 'vehicle',
            render: (_, record) => (
                <div>
                    <div className="vehicle-make">{record.vehicleMake}</div>
                    <div className="vehicle-model">{record.vehicleModel}</div>
                </div>
            ),
            filters: [
                { text: 'Tesla', value: 'Tesla' },
                { text: 'Nissan', value: 'Nissan' },
                { text: 'BMW', value: 'BMW' },
                { text: 'Chevrolet', value: 'Chevrolet' },
                { text: 'Audi', value: 'Audi' }
            ],
            onFilter: (value, record) => record.vehicleMake === value
        }
    ]

    return (
        <div className="charging-sessions-page">
            <PageHeader
                title="Charging Sessions"
                breadcrumbs={[
                    { title: 'Charging Sessions' }
                ]}
            >
                <Button type="primary" size="large" style={primaryButtonStyle} icon={<DownloadOutlined />}>
                    Download Report
                </Button>
            </PageHeader>

            {/* Table */}
            <div className="page-content">
                {/* Results counter */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                }}>
                    <div style={{ fontSize: 14, color: '#666' }}>
                        {sessions.length} result{sessions.length !== 1 ? 's' : ''}
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={sessions}
                    rowKey="id"
                    pagination={{
                        total: sessions.length,
                        pageSize: 20,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} sessions`
                    }}
                    className="sessions-table"
                    scroll={{ x: 1500 }}
                    onChange={(pagination, filters, sorter) => {
                        setActiveFilters(filters)
                    }}
                />
            </div>
        </div>
    )
}

export default ChargingSessionsPage
