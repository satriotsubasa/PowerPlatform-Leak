import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { DynamicsAction } from '#types/global';
import type { ActionConfig } from '#config/actions';
import StandardActionButton, {
  StandardActionGrid,
} from '../../sidebar/components/StandardActionButton';
import { getMaterial3ModeTokens, material3Radii } from '../../ui/material3/material3Tokens';

interface PopupActionSectionProps {
  title: string;
  actions: ActionConfig[];
  onActionClick: (actionId: DynamicsAction) => void;
  emphasizeFeatured?: boolean;
}

const PopupActionSection: React.FC<PopupActionSectionProps> = ({
  title,
  actions,
  onActionClick,
  emphasizeFeatured = false,
}) => {
  const theme = useTheme();
  const tokens = getMaterial3ModeTokens(theme.palette.mode === 'dark' ? 'dark' : 'light');
  const visibleActions = emphasizeFeatured ? actions.slice(0) : actions;

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: material3Radii.large,
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Typography
          variant='subtitle2'
          sx={{
            color: tokens.onSurfaceVariant,
            mb: 1.25,
            textTransform: 'uppercase',
          }}
        >
          {title}
        </Typography>

        {visibleActions.length > 0 && (
          <StandardActionGrid compactColumns='repeat(3, minmax(0, 1fr))'>
            {visibleActions.map(action => (
              <StandardActionButton
                key={action.id}
                id={action.id}
                label={action.label}
                icon={action.icon}
                tooltip={action.tooltip}
                disabled={action.disabled}
                onClick={() => onActionClick(action.id)}
                featuredTone={emphasizeFeatured ? action.featuredTone : undefined}
                layout='grid'
                showFavorite={false}
              />
            ))}
          </StandardActionGrid>
        )}
      </CardContent>
    </Card>
  );
};

export default PopupActionSection;
