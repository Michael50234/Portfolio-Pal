import { Box, Skeleton } from '@mui/material'
import React from 'react'
import LoadingSpinner from '../Spinners/LoadingSpinner'
import ErrorDashboardCell from './ErrorDashboardCell'
import EmptyDashboardCell from './EmptyDashboardCell'

type DashBoardCellWrapper = { 
    isError: boolean, 
    isPending: boolean, 
    isEmpty: boolean, 
    error: { 
        message: string,
        action: {
            action: () => void
            actionMessage: string
        }
    } 
    empty: {
        message: string,
        action?: {
            actionMessage: string,
            action: () => void
        }
    },
    loadingSkeletion: React.ReactElement,
    children: React.ReactElement
}

const DashboardCellWrapper = ({isError, isPending, isEmpty, error, empty, children}: DashBoardCellWrapper) => {
    if(isPending) {
        return <Skeleton></Skeleton>
    } else if (isError) {
        return <ErrorDashboardCell message={error.message} action={error.action}/>
    } else if (isEmpty) {
        return <EmptyDashboardCell message={empty.message} />
    } else {
        return <React.Fragment>{children}</React.Fragment>
    }
}

export default DashboardCellWrapper;
