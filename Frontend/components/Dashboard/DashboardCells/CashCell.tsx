import { Box, Button, Dialog, DialogContent, DialogTitle, IconButton, Pagination, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import React, { useState } from 'react';

import style from "./dashboard.module.css";
import QueryStateWrapper from '../QueryStateWrapper';
import { mockCash, mockCashTransfers } from '@/mockData';
import { useQuery } from '@tanstack/react-query';
import { CashBalance, CashTransfer } from '@/types/dashboard';
import { formatCurrency } from '@/utilities/formatting';

const CashCell = ({profileId}: {profileId: string}) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [page, setPage] = useState(1);
    // For now only 5 per page
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const { data: cashBalance, isPending, isError, refetch: refetchCashBalance } = useQuery({
        queryKey: ["cashBalance", profileId],
        queryFn: () => fetchCashBalance(profileId),
        enabled: !!profileId
    });

    const { data: cashTransfers, isPending: isTransfersPending, isError: isTransfersError, refetch: refetchCashTransfers} = useQuery({
        queryKey: ["cashTransfers", profileId, rowsPerPage],
        queryFn: () => fetchCashTransfers(profileId, rowsPerPage, page),
        enabled: !!profileId
    });

    const onDialogClose = () => {
        setDialogOpen(false);
    }

    const onDialogOpen = () => {
        setDialogOpen(true);
    }

    return (
        <Box className={style.dashboardCell} sx={{ gridArea: "cash"}}>
            <QueryStateWrapper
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
                    <Typography sx={{ textAlign: "center", fontSize: "1.8rem", fontWeight: 600}}>{formatCurrency(cashBalance?.balance ?? 0)}</Typography>
                    <Box sx={{ display: "flex", justifyContent: "center", width: "100%", gap: "10px"}}>
                        <Button variant="outlined" sx={{width: "20%", minWidth: "100px", maxWidth: "200px"}}>Deposit</Button>
                        <Button variant="outlined" sx={{width: "20%", minWidth: "100px", maxWidth: "200px"}}>Withdraw</Button>
                    </Box>
                    <Typography sx={{ 
                            color: "var(--text-muted)", 
                            textAlign: "center",
                            cursor: "pointer",
                            transition:"textDecoration 0.2s linear", 
                            "&:hover": {textDecoration: "underline solid black 1px"},
                        }}
                        onClick={() => onDialogOpen()}
                    >
                        View Cash Transfer History
                    </Typography>
                    <Dialog open={dialogOpen} onClose={onDialogClose}>
                        <QueryStateWrapper
                            isError={isTransfersError}
                            isPending={isTransfersPending}
                            isEmpty={false}
                            error={{
                                message: "Failed to stock holdings",
                                action: {
                                    action: () => refetchCashBalance(),
                                    actionMessage: "Reload cash balance data",
                                }
                            }}
                            empty={{
                                message: "No Cash Transfers So Far",
                            }}
                            loadingSkeletion={<Box></Box>}
                        >   
                            <>
                                <DialogTitle>
                                    <Box sx={{ display: "flex"}}>
                                        <Typography sx={{ pt: "5px", fontSize: "1.2rem", fontWeight: 500}}>
                                            Cash Transfer History
                                        </Typography>
                                        <IconButton sx={{ ml: "auto"}} onClick={() => onDialogClose()}>
                                            <CloseIcon />
                                        </IconButton>

                                    </Box>
                                </DialogTitle>
                                <DialogContent
                                    sx={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "10px",
                                        width: "500px",
                                        alignItems: "center",
                                        justifyContent: "center"
                                    }}
                                >
                                    { cashTransfers ? cashTransfers.cashTransfers.map((cashTransfer) => {
                                        return (
                                            <Box key={cashTransfer.id} sx={{ backgroundColor: "var(--surface)", p: "10px", width: "100%", borderRadius: "3px"}}>
                                                <Typography sx={{ fontSize: "0.8rem" }}>{cashTransfer.transferType}</Typography>
                                                <Typography sx={{ fontWeight: 500, color: cashTransfer.transferType === "DEPOSIT" ? "var(--gains)" : "var(--losses)" }}>{formatCurrency(cashTransfer.amount)}</Typography>
                                                <Typography sx={{ fontSize: "0.8rem", color: "var(--text-muted)"}}>{new Date(cashTransfer.createdAt).toLocaleString()}</Typography>
                                            </Box> 
                                        )
                                    }) : (
                                        <Box>
                                            <Typography>Failed to load cash transfer history</Typography>
                                            <Button onClick={() => refetchCashTransfers()}>Reload Cash Transfer History</Button>
                                        </Box>)}
                                    <Pagination count={Math.ceil((cashTransfers?.total ?? 0) / rowsPerPage)} page={page} onChange={(_, newPage) => setPage(newPage)} sx={{ width: "fit-content"}}/>
                                </DialogContent>
                            </>
                        </QueryStateWrapper>
                    </Dialog>
                </Box>
            </QueryStateWrapper>
        </Box>
    ) 
}

const fetchCashBalance = async (profileId: string): Promise<CashBalance> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profiles/${profileId}/cash`, {
        method: "GET",
        credentials: "include"
    });

    if(!response.ok) {
        throw new Error("Failed to fetch cash balance");
    }

    const data = await response.json();

    return data;
}

const fetchCashTransfers = async (profileId: string, rowsPerPage: number, page: number): Promise<{cashTransfers: CashTransfer[], total: number}> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profiles/${profileId}/cash/transfers?rowsPerPage=${rowsPerPage}&page=${page}`, {
        method: "GET",
        credentials: "include"
    });

    if(!response.ok) {
        throw new Error("Failed to fetch cash balance");
    }

    const data = await response.json();

    return data;
}


const transferCash = (type: CashTransfer["transferType"], amount: number) => {

}

export default CashCell;
