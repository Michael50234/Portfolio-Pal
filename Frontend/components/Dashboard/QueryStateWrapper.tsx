import { Box, Skeleton } from '@mui/material'
import React from 'react'
import ErrorDashboardCell from './DashboardCells/ErrorDashboardCell'
import EmptyDashboardCell from './DashboardCells/EmptyDashboardCell'

type QueryStateWrapper = { 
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

const QueryStateWrapper = ({isError, isPending, isEmpty, error, empty, children, loadingSkeletion}: QueryStateWrapper) => {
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

export default QueryStateWrapper;
