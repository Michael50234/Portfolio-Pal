'use client';

import { Box, Button, ButtonGroup, IconButton, Pagination, Paper, Stack, Typography } from '@mui/material';
import React, { useState } from 'react'
import { useQuery } from "@tanstack/react-query"

import LoadingSpinner from '@/components/Spinners/LoadingSpinner';
import DashboardCell from '@/components/Dashboard/QueryStateWrapper';
import PortfolioCell from '@/components/Dashboard/DashboardCells/PortfolioCell';
import { useParams } from 'next/navigation';
import { mockCash, mockHoldings, mockPortfolioSummary, mockTopMovers, mockWatchList } from '@/mockData';
import { CashBalance, Holding, PortfolioSummary, TopMovers, WatchListResponse } from '@/types/dashboard';
import HoldingsCell from '@/components/Dashboard/DashboardCells/HoldingsCell';
import CashCell from '@/components/Dashboard/DashboardCells/CashCell';

const fetchTopMovers = async (profileId: string): Promise<TopMovers> => {
  return mockTopMovers;
}

const fetchWatchList = async (profileId: string): Promise<WatchListResponse> => {
  return mockWatchList;
}

const page = () => {
  const { profileId } = useParams<{ profileId: string }>();

  const { data: topMovers, isLoading: isTopMoversLoading, isPending: isTopMoversPending, refetch: refetchTopMovers} = useQuery({
    queryKey: ["topMovers", profileId], 
    queryFn: () => fetchTopMovers(profileId),
    enabled: !!profileId
  });

  const { data: watchList, isLoading: isWatchListLoading, isPending: isWatchListPending, refetch: refetchWatchList} = useQuery({
    queryKey: ["watchList", profileId],
    queryFn: () => fetchWatchList(profileId),
    enabled: !!!profileId
  });

  return (
      <Box 
        sx={{
          flexDirection: "column",
          minHeight: "calc(100vh - 64px) ",
          mx: "100px",
          display: "flex",
          justifyContent: "center"
        }}
      >
        <Button sx={{ mr: "auto"}}>Reload</Button>
        <Box
          sx={{
            borderRadius: "10px",
          p: "10px",
            gap: 2,
            backgroundColor: "var(--surface)",
            display: "grid",
            width: "100%",
            gridAutoRows: "minmax(200px, max-content)",
            alignSelf: "start",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gridTemplateAreas: `
              "chart chart holdings"
              "watchlist movers cash"
            `,
            alignItems: "center",
            justifyItems: "center"
          }}
        >
          <PortfolioCell profileId={profileId}/>
          <HoldingsCell profileId={profileId}/>
          <Box sx={{ gridArea: "watchlist", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Watchlist</Box>
          <Box sx={{ gridArea: "movers", backgroundColor: "var(--surface-sunken)", height: "100%", width: "100%"}}>Movers</Box>
          <CashCell profileId={profileId}/>
        </Box>
      </Box>
  )
};


export default page;
