import React, { useState, useEffect } from 'react';
import { InputNumber } from 'antd';

interface NumberInputProps {
    value: number | undefined;
    placeholder: string;
    onSave: (newValue: number | null) => void;
    style?: React.CSSProperties;
}

const NumberInput: React.FC<NumberInputProps> = React.memo(({
    value,
    placeholder,
    onSave,
    style
}) => {
    const [localValue, setLocalValue] = useState<number | null>(value ?? null);

    useEffect(() => {
        setLocalValue(value ?? null);
    }, [value]);

    const handleBlur = () => {
        if (localValue !== value) {
            onSave(localValue);
        }
    };

    const handlePressEnter = () => {
        if (localValue !== value) {
            onSave(localValue);
        }
    };

    return (
        <InputNumber
            value={localValue ?? undefined}
            onChange={(val) => setLocalValue(typeof val === 'number' ? val : null)}
            onBlur={handleBlur}
            onPressEnter={handlePressEnter}
            placeholder={placeholder}
            size="small"
            style={style}
        />
    );
});

export default NumberInput;
