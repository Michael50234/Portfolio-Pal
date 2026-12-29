import React, { useMemo } from 'react';

import style from "./dashboard.module.css";
import { Box, Divider, Typography } from '@mui/material';
import QueryStateWrapper from '../QueryStateWrapper';
import GainLossTypography from '@/components/GainLossTypography';
import { mockTopMovers } from '@/mockData';
import { TopMovers } from '@/types/dashboard';
import { useQuery } from '@tanstack/react-query';
import { formatCurrency, formatGainLossCurrency, formatGainLossPercent } from '@/utilities/formatting';

const TopMoversCell = ({profileId}: {profileId: string}) => {
    const { data: topMovers, isLoading, isPending, isError, refetch: refetchTopMovers} = useQuery({
        queryKey: ["topMovers"], 
        queryFn: () => fetchTopMovers(),
        enabled: !!profileId
    });

    // Backend returns top 10 losers and gainers, for now we will only use top 2 of each to avoid clutter
    const topGainers = useMemo(() => {
        return topMovers?.gainers.slice(0, 2);
    }, [topMovers]);

    const topLosers = useMemo(() => {
        return topMovers?.losers.slice(0, 2);
    }, [topMovers]);

    return (
        <Box className={style.dashboardCell} sx={{ gridArea: "movers"}}>
            <QueryStateWrapper
                isError={isError}
                isPending={isPending}
                isEmpty={false}
                error={{
                    message: "Failed to stock holdings",
                    action: {
                        action: () => refetchTopMovers(),
                        actionMessage: "Reload cash balance data",
                    }
                }}
                empty={{
                    message: "No stocks in watchlist. Add some now by searching stocks and adding them to the watchlist",
                }}
                loadingSkeletion={<Box></Box>}
            >
                <Box
                    sx={{
                        display: "flex",
                        gap: "10px"
                    }}
                >
                    <Box sx={{ flex: "1", display: "flex", flexDirection: "column", gap: "10px", alignContent: "center"}}>
                        <Typography sx={{ textAlign: "center", fontWeight: "500", fontSize: "1.2rem"}}>Top Gainers</Typography>
                        {topGainers?.map((topGainer) => 
                            <Box key={topGainer.ticker} sx={{backgroundColor: "var(--stock-card)", p: "10px", borderRadius: "4px", height: "60px"}}>
                                <Box sx={{ display: "flex"}}>
                                    <Typography sx={{mr: "auto", fontWeight: "600"}}>{topGainer.ticker}</Typography>
                                    <Typography>{formatCurrency(topGainer.price ?? 0)}</Typography>
                                </Box>
                                <Box sx={{ display: "flex"}}>
                                    <GainLossTypography value={topGainer.change ?? 0} sx={{ml: "auto"}}>
                                        {formatGainLossCurrency(topGainer.change ?? 0)} ({formatGainLossPercent(topGainer.percent_change?? 0)})
                                    </GainLossTypography>
                                </Box>                            
                            </Box>
                        )}
                    </Box>
                    <Divider orientation="vertical" sx={{height: "200px"}} />
                    <Box sx={{ flex: "1", display: "flex", flexDirection: "column", gap: "10px", alignContent: "center" }}>
                        <Typography sx={{ textAlign: "center", fontWeight: "500", fontSize: "1.2rem" }}>Top Losers</Typography>
                        {topLosers?.map((topLoser) => 
                            <Box key={topLoser.ticker} sx={{backgroundColor: "var(--stock-card)", p: "8px", borderRadius: "4px", height: "60px"}}>
                                <Box sx={{ display: "flex"}}>
                                    <Typography sx={{mr: "auto", fontWeight: "600"}}>{topLoser.ticker}</Typography>
                                    <Typography>{formatCurrency(topLoser.price ?? 0)}</Typography>
                                </Box>
                                <Box sx={{ display: "flex"}}>
                                    <GainLossTypography value={topLoser.change ?? 0} sx={{ml: "auto"}}>
                                        {formatGainLossCurrency(topLoser.change ?? 0)} ({formatGainLossPercent(topLoser.percent_change?? 0)})
                                    </GainLossTypography>
                                </Box>                            
                            </Box>
                        )}
                    </Box>
                </Box>
            </QueryStateWrapper>
        </Box>
    )
}

const fetchTopMovers = async (): Promise<TopMovers> => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/stocks/top-movers`, {
    method: "GET",
    credentials: "include"
  });

  if(!response.ok) {
    throw new Error("Failed to fetch top movers");
  }

  const data = await response.json();

  return data;
}

export default TopMoversCell
