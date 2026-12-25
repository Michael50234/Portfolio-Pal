import { Box, Button, Typography } from '@mui/material';
import React from 'react';

import style from "./dashboard.module.css";
import DashboardCellWrapper from './DashboardCellWrapper';
import { mockCash } from '@/mockData';
import { useQuery } from '@tanstack/react-query';
import { CashBalance } from '@/types/dashboard';

const CashCell = ({profileId}: {profileId: string}) => {
    const { data: cashBalance, isPending, isError, refetch: refetchCashBalance } = useQuery({
        queryKey: ["cashBalance", profileId],
        queryFn: () => fetchCashBalance(profileId),
        enabled: !!profileId
    });

    return (
        <Box className={style.dashboardCell} sx={{ gridArea: "cash"}}>
            <DashboardCellWrapper
                isError={isError}
                isPending={isPending}
                isEmpty={false}
                error={{
                    message: "Failed to stock holdings",
                    action: {
                        action: () => refetchCashBalance(),
                        actionMessage: "Reload cash balance data",
                    }
                }}
                empty={{
                    message: "N/A (This cell is never empty)",
                }}
                loadingSkeletion={<Box></Box>}
            >
                <Box sx={{ display: "flex", flexDirection: "column", alignContent: "center", justifyContent: "center", gap: "10px"}}>
                    <Typography sx={{ textAlign: "center", fontWeight: "500", fontSize: "1.2rem"}}>Balance of</Typography>
                    <Typography sx={{ textAlign: "center", fontSize: "2rem", fontWeight: 600}}>{cashBalance?.balance ?? 0}</Typography>
                    <Box sx={{ display: "flex", justifyContent: "center", width: "100%", gap: "10px"}}>
                        <Button variant="outlined" sx={{width: "20%", minWidth: "100px", maxWidth: "200px"}}>Deposit</Button>
                        <Button variant="outlined" sx={{width: "20%", minWidth: "100px", maxWidth: "200px"}}>Withdraw</Button>
                    </Box>
                    <Typography sx={{ 
                        color: "var(--text-muted)", 
                        textAlign: "center",
                        transition: "textDecoration 0.2s linear", 
                         "&:hover": {textDecoration: "underline solid black 1px"}}}
                    >
                        View Cash Transfer History
                    </Typography>
                </Box>
            </DashboardCellWrapper>
        </Box>
    ) 
}

const fetchCashBalance = async (profileId: string): Promise<CashBalance> => {
    return mockCash;
}

const transferCash = (type: "Withdraw" | "Deposit", amount: number) => {

}

export default CashCell
