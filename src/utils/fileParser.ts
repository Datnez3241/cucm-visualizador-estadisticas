import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { DeviceRecord } from '../types/cdr';

// Exact mapping based on user screenshot + commons variants
const COLUMN_MAPPINGS: { [key in keyof DeviceRecord]?: string[] } = {
    deviceName: ['Device Name(Line)Sort Descending', 'device name', 'devicenamelinesortdescending'],
    description: ['Description', 'description', 'desc'],
    extension: ['Extension', 'extension', 'dn', 'directory number'],
    deviceProtocol: ['Device Protocol', 'device protocol', 'protocol'],
    status: ['Status', 'status', 'registration status'],
    lastRegistered: ['Last Registered', 'last registered', 'last registration'],
    lastActive: ['Last Active', 'last active', 'last seen'],
    unifiedCM: ['Unified CM', 'unified cm', 'cucm', 'call manager'],
    ipAddress: ['IP Address', 'ip address', 'ip'],
    model: [' ', 'model', 'device model'] // Empty header ' ' contains the model
};

const normalizeDeviceData = (data: unknown[]): DeviceRecord[] => {
    if (!data || data.length === 0) return [];

    const firstRow = data[0] as Record<string, unknown>;
    const headerMap: { [key: string]: keyof DeviceRecord } = {};

    // 1. Build Header Map
    Object.keys(firstRow).forEach(rawHeader => {
        const normalizedHeader = rawHeader.toLowerCase().trim();
        let match: keyof DeviceRecord | undefined;

        // A. Direct/Exact lookup provided in MAPPINGS (Case sensitive or exact string match)
        for (const [targetKey, possibleNames] of Object.entries(COLUMN_MAPPINGS)) {
            if (possibleNames.includes(rawHeader)) {
                match = targetKey as keyof DeviceRecord;
                break;
            }
        }

        // B. Fuzzy lookup (normalized)
        if (!match) {
            const cleanHeader = normalizedHeader.replace(/[^a-z0-9]/g, '');
            for (const [targetKey, possibleNames] of Object.entries(COLUMN_MAPPINGS)) {
                if (possibleNames.some(name => {
                    const cleanName = name.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
                    // Special case for the empty header mapping to 'model'
                    if (name === ' ' && rawHeader.trim() === '') return true;
                    return cleanName === cleanHeader;
                })) {
                    match = targetKey as keyof DeviceRecord;
                    break;
                }
            }
        }

        // C. Specific fallback for empty string header -> model
        if (!match && rawHeader.trim() === '') {
            match = 'model';
        }

        if (match) {
            headerMap[rawHeader] = match;
        }
    });

    // 2. Map Data
    return data.map(row => {
        const record = row as Record<string, unknown>;
        const newRow: Partial<Record<keyof DeviceRecord, unknown>> = {};

        // Transfer mapped fields
        Object.keys(record).forEach(key => {
            const mappedKey = headerMap[key];
            if (mappedKey) {
                newRow[mappedKey] = record[key];
            }
        });

        // Return with defaults to ensure UI doesn't crash
        return {
            deviceName: String(newRow.deviceName || ''),
            description: String(newRow.description || ''),
            extension: String(newRow.extension || ''),
            deviceProtocol: String(newRow.deviceProtocol || ''),
            status: String(newRow.status || 'Unknown'),
            lastRegistered: String(newRow.lastRegistered || ''),
            lastActive: String(newRow.lastActive || ''),
            unifiedCM: String(newRow.unifiedCM || ''),
            ipAddress: String(newRow.ipAddress || ''),
            model: String(newRow.model || 'Unknown Device')
        };
    });
};

export const parseFile = (file: File): Promise<DeviceRecord[]> => {
    return new Promise((resolve, reject) => {
        const extension = file.name.split('.').pop()?.toLowerCase();

        if (extension === 'csv') {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                transformHeader: (h: string) => h.trim(),
                complete: (results: Papa.ParseResult<unknown>) => {
                    const normalized = normalizeDeviceData(results.data);
                    resolve(normalized);
                },
                error: (error: Error) => {
                    reject(error);
                }
            });
        } else if (extension === 'xlsx' || extension === 'xls') {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target?.result as ArrayBuffer);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet);
                    const normalized = normalizeDeviceData(jsonData as unknown[]);
                    resolve(normalized);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = (error) => reject(error);
            reader.readAsArrayBuffer(file);
        } else {
            reject(new Error('Unsupported file type'));
        }
    });
};
