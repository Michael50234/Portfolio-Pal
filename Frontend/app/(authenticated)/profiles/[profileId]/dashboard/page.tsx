'use client';

import { Box, Button, ButtonGroup, IconButton, Pagination, Paper, Stack, Typography } from '@mui/material';
import CachedIcon from '@mui/icons-material/Cached';

import PortfolioCell from '@/components/Dashboard/DashboardCells/PortfolioCell';
import { useParams } from 'next/navigation';
import HoldingsCell from '@/components/Dashboard/DashboardCells/HoldingsCell';
import CashCell from '@/components/Dashboard/DashboardCells/CashCell';
import WatchlistCell from '@/components/Dashboard/DashboardCells/WatchlistCell';
import TopMoversCell from '@/components/Dashboard/DashboardCells/TopMoversCell';

const page = () => {
  const { profileId } = useParams<{ profileId: string }>();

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
        <Button sx={{ml: "10px", mt: "5px", alignSelf: "start"}} variant="outlined"><CachedIcon sx={{mr: "5px"}}/>Reload</Button>
        <Box
          sx={{
            borderRadius: "10px",
            p: "10px",
            gap: 2,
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
          <WatchlistCell profileId={profileId} />
          <TopMoversCell profileId={profileId} />
          <CashCell profileId={profileId}/>
        </Box>
      </Box>
  )
};


export default page;
