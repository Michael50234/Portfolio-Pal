import React from 'react'
import { Box, Button, ButtonGroup, Stack, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'

import style from "./dashboard.module.css";
import { mockPortfolioSummary } from '@/mockData'
import { PortfolioSummary } from '@/types/dashboard'
import { formatGainLossCurrency, formatGainLossPercent, formatCurrency } from '@/utilities/formatting'
import QueryStateWrapper from '../QueryStateWrapper'
import GainLossTypography from '@/components/GainLossTypography';
import PortfolioValueChart from './PortfolioValueChart';

const fetchPortfolioSummary = async (profileId: string): Promise<PortfolioSummary> => {
  return mockPortfolioSummary;
}

const PortfolioCell = ({ profileId }: {profileId: string}) => {
    const { data: portfolioSummary, isPending, isError, refetch: refetchPortfolioSummary} = useQuery({
        queryKey: ["portfolioSummary", profileId],
        queryFn: () => fetchPortfolioSummary(profileId),
        enabled: !!profileId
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
                        gap: 0.7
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
                            width: "600px", 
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
                        <Button>5D</Button>
                        <Button>1M</Button>
                        <Button>6M</Button>
                        <Button>YTD</Button>
                        <Button>1Y</Button>
                        <Button>5Y</Button>
                        <Button>All</Button>
                    </ButtonGroup>
                </Stack>
            </QueryStateWrapper>
        </Box>
    )
}



export default PortfolioCell;
