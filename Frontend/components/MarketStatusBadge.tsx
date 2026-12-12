'use client';

import React from 'react'
import CircleIcon from '@mui/icons-material/Circle';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

const getMarketStatus = async (): Promise<{ isOpen: boolean }> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/stocks/market-status`, {
        method: "GET",
        credentials: "include"
    });

    if(!response.ok) {
        throw new Error("Failed to fetch market status");
    }

    return response.json();
}

const MarketStatusBadge = () => {
    // Check again every minute
    const { data } = useQuery({
        queryKey: ["marketStatus"],
        queryFn: getMarketStatus,
        refetchInterval: 1000 * 60
    });

    // Show closed until we know the market is open
    const marketStatus = data?.isOpen ?? false;

    return (
        <Box sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            ml: "5px",
        }}>
            <CircleIcon sx={{ fontSize: 10, color: marketStatus ? "var(--gains-bright)" : "var(--text-muted)"}}/>
            <Typography sx={{color: marketStatus ? "var(--gains)" : "var(--text-muted)", fontWeight: 500}}>{marketStatus ? "Market Open" : "Market Closed"}</Typography>
        </Box>
    )
}

export default MarketStatusBadge
