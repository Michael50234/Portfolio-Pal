import React from 'react'
import { Box, Button, ButtonGroup, Stack, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'

import style from "./dashboard.module.css";
import { mockPortfolioSummary } from '@/mockData'
import { PortfolioSummary } from '@/types/dashboard'
import { formatGainLossCurrency, formatGainLossPercent } from '@/utilities/formatting'
import DashboardCellWrapper from './DashboardCellWrapper'

const fetchPortfolioSummary = async (profileId: string): Promise<PortfolioSummary> => {
  return mockPortfolioSummary;
}

const PortfolioCell = ({ profileId }: {profileId: string}) => {
    const { data: portfolioSummary, isLoading: isPortfolioSummaryLoading, isPending: isPortfolioSummaryPending, isError, refetch: refetchPortfolioSummary} = useQuery({
        queryKey: ["portfolioSummary", profileId],
        queryFn: () => fetchPortfolioSummary(profileId),
        enabled: !!profileId
    });

    return (
        <Box className={style.dashboardCell} sx={{ gridArea: "chart" }}>
            <DashboardCellWrapper
                isError={isError} 
                isPending={isPortfolioSummaryPending} 
                isEmpty={false} 
                loadingSkeletion={<Box></Box>}
                error={{
                    message: "Failed to load portfolio data",
                    action: {
                        action: () => {},
                        actionMessage: "Retry"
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
                    <Typography sx={{ fontSize: "1.2rem"}}><span style={{ fontWeight: "700"}}>Portfolio Value:</span> ${500}</Typography>
                    <Box sx={{
                        display: "flex",
                        gap: "20px"
                    }}>
                        <Box sx={{ display: "flex"}}>
                            <Typography sx={{
                                color: (portfolioSummary?.allTimeGainLoss ?? 0) >= 0 ? "var(--gains)" : "var(--losses)",
                                fontWeight: 500,
                            }}>
                                {`${formatGainLossCurrency(portfolioSummary?.allTimeGainLoss ?? 0)} (${formatGainLossPercent(portfolioSummary?.allTimeGainLossPct ?? 0)})`}
                            </Typography>
                            <Typography sx={{fontWeight: 500, ml: "5px"}}>All Time</Typography>
                        </Box>
                        <Box sx={{ display: "flex"}}>
                            <Typography sx={{
                                color: (portfolioSummary?.allTimeGainLoss ?? 0) >= 0 ? "var(--gains)" : "var(--losses)",
                                fontWeight: 500
                            }}>
                                {`${formatGainLossCurrency(portfolioSummary?.dailyGainLoss ?? 0)} (${formatGainLossPercent(portfolioSummary?.dailyGainLossPct ?? 0)})`}
                            </Typography>
                            <Typography sx={{fontWeight: 500, ml: "5px"}}>Today</Typography>
                        </Box>
                    </Box>
                    <Box 
                        component={"img"} 
                        src="https://fastpng.com/images/file/minion-4s-5s-cartoon-plus-iphone-transparent-clipart-minion-cartoon-png-png-download-v8mnybbrnsgtuhq9.png"
                        sx={{
                            height: "350px",
                            width: "600px", 
                            objectFit: "cover"
                        }}
                    />
                    <ButtonGroup variant="text" sx={{p: "10px"}}>
                        <Button>5D</Button>
                        <Button>1M</Button>
                        <Button>6M</Button>
                        <Button>YTD</Button>
                        <Button>1Y</Button>
                        <Button>5Y</Button>
                        <Button>All</Button>
                    </ButtonGroup>
                </Stack>
            </DashboardCellWrapper>
        </Box>
    )
}



export default PortfolioCell;
