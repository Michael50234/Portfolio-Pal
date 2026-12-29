import React, { useState } from 'react'
import { Box, Button, ButtonGroup, Stack, Typography } from '@mui/material'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

import style from "./dashboard.module.css";
import { mockPortfolioSummary } from '@/mockData'
import { PortfolioSummary } from '@/types/dashboard'
import { formatGainLossCurrency, formatGainLossPercent, formatCurrency } from '@/utilities/formatting'
import QueryStateWrapper from '../QueryStateWrapper'
import GainLossTypography from '@/components/GainLossTypography';
import PortfolioValueChart from './PortfolioValueChart';

type TimePeriod = "5D" | "1M" | "6M" | "YTD" | "1Y" | "5Y" | "All"

const PortfolioCell = ({ profileId }: {profileId: string}) => {
    const [timePeriod, setTimePeriod] = useState<TimePeriod>("All");

    const { data: portfolioSummary, isPending, isError, refetch: refetchPortfolioSummary} = useQuery({
        queryKey: ["portfolioSummary", profileId, timePeriod],
        queryFn: () => fetchPortfolioSummary(profileId, timePeriod),
        enabled: !!profileId,
        placeholderData: keepPreviousData
    });

    return (
        <Box className={style.dashboardCell} sx={{ gridArea: "chart" }}>
            <QueryStateWrapper
                isError={isError} 
                isPending={isPending} 
                isEmpty={false} 
                loadingSkeletion={<Box></Box>}
                error={{
                    message: "Failed to load portfolio data",
                    action: {
                        action: () => refetchPortfolioSummary(),
                        actionMessage: "Retry loadings the portfolio data"
                    }
                }}
                empty={{
                    message: "No data right now. Purchase some stocks to get started."
                }}
            >
                <Stack
                    sx={{
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 0.7,
                        px: "40px"
                    }}
                >
                    <Typography sx={{ fontSize: "2rem", fontWeight: "600"}}>{`Portfolio Value: ${formatCurrency(portfolioSummary?.portfolioValue ?? 0)}`}</Typography>
                    <Box sx={{
                        display: "flex",
                        gap: "20px"
                    }}>
                        <Box sx={{ display: "flex"}}>
                            <GainLossTypography value={portfolioSummary?.allTimeGainLoss ?? 0}>
                                {`${formatGainLossCurrency(portfolioSummary?.allTimeGainLoss ?? 0)} (${formatGainLossPercent(portfolioSummary?.allTimeGainLossPct ?? 0)})`}
                            </GainLossTypography>
                            <Typography sx={{fontWeight: 500, ml: "5px"}}>All Time</Typography>
                        </Box>
                        <Box sx={{ display: "flex"}}>
                            <GainLossTypography value={portfolioSummary?.dailyGainLoss ?? 0}>
                                {`${formatGainLossCurrency(portfolioSummary?.dailyGainLoss ?? 0)} (${formatGainLossPercent(portfolioSummary?.dailyGainLossPct ?? 0)})`}
                            </GainLossTypography>
                            <Typography sx={{fontWeight: 500, ml: "5px"}}>Today</Typography>
                        </Box>
                    </Box>
                    <Box 
                        sx={{
                            height: "330px",
                            width: "100%", 
                        }}
                    >
                        {portfolioSummary ? <PortfolioValueChart portfolioSummary={portfolioSummary}/> : <Box />}
                    </Box>
                    <ButtonGroup 
                        variant="text" 
                        sx={{
                            p: "10px",
                            "& .MuiButton-root": {
                                color: "var(--text-muted)",
                                border: 0,
                                "&:hover": {
                                    backgroundColor: "var(--stock-card)"
                                }
                            }
                        }}
                    >
                        <Button onClick={() => setTimePeriod("5D")}>5D</Button>
                        <Button onClick={() => setTimePeriod("1M")}>1M</Button>
                        <Button onClick={() => setTimePeriod("6M")}>6M</Button>
                        <Button onClick={() => setTimePeriod("YTD")}>YTD</Button>
                        <Button onClick={() => setTimePeriod("1Y")}>1Y</Button>
                        <Button onClick={() => setTimePeriod("5Y")}>5Y</Button>
                        <Button onClick={() => setTimePeriod("All")}>All</Button>
                    </ButtonGroup>
                </Stack>
            </QueryStateWrapper>
        </Box>
    )
}

const fetchPortfolioSummary = async (profileId: string, timePeriod: TimePeriod): Promise<PortfolioSummary> => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profiles/${profileId}/portfolio/summary?timePeriod=${timePeriod}`, {
    method: "GET",
    credentials: "include"
  });

  if(!response.ok) {
    throw new Error("Failed to fetch portfolio summary");
  }

  const data = await response.json();

  return data;
}

export default PortfolioCell;
