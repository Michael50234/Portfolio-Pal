import React from 'react'
import { Typography } from '@mui/material'

const GainLossTypography = ({ value, sx, children }: {value: number, sx?: object, children: React.ReactNode}) => {
    return (
        <Typography
            sx={{
                color: value >= 0 ? "var(--gains)" : "var(--losses)",
                fontWeight: 500,
                ...sx
            }}
        >
            {children}
        </Typography>
    )
}

export default GainLossTypography;
