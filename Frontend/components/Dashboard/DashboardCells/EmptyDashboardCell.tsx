import { Button, Typography } from '@mui/material'
import React from 'react'

const EmptyDashboardCell = ({message, action}: {message: string, action?: {actionMessage: string, action: () => void}}) => {

    return (
        <React.Fragment>
            <Typography>{message}</Typography>
            { action ? <Button onClick={action.action} variant="text">{action.actionMessage}</Button> : ""}
        </React.Fragment>
    )
}

export default EmptyDashboardCell
