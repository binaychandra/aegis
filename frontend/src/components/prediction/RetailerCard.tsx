// import React from 'react';
// import { MiniAreaChart } from './MiniAreaChart';
// import { PredictionResponse } from '../../types';
// import { RETAILER_COLORS } from './PredictionChart';

// export type RetailerKey = Exclude<keyof PredictionResponse, 'TOTAL_MARKET'>;

// interface RetailerCardProps {
//   retailer: RetailerKey;
//   data: PredictionResponse;
// }

// export const RetailerCard: React.FC<RetailerCardProps> = ({ retailer, data }) => {
//   const total = Object.values(data[retailer]).reduce((sum: number, val) =>
//     sum + (typeof val === 'number' ? val : Number(val) || 0), 0);
  
//   return (
//     <div className="bg-white p-4 rounded-lg shadow flex-1 min-w-[200px]">
//       <div className="flex justify-between items-start mb-4">
//         <div className="flex items-center gap-2">
//           <img
//             src={`/assets/icons/${retailer.toLowerCase()}.svg`}
//             alt=""
//             className="w-10 h-8 object-contain"
//             aria-hidden="true"
//           />
//           <span className="sr-only">{retailer}</span>
//         </div>
//         <div className="text-lg font-bold text-blue-600">
//           £{total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
//         </div>
//       </div>
//       {/* <div className="h-20">
//         <MiniAreaChart
//           data={Object.values(data[retailer]).map(Number)}
//           color={RETAILER_COLORS[retailer]}
//         />
//       </div> */}
//     </div>
//   );
// };

import React from 'react';

export type RetailerKey = 'ASDA' | 'MORRISONS' | 'SAINSBURYS' | 'TESCO' | 'Others';

interface RetailerCardProps {
  retailer: RetailerKey;
  data: any; // Prediction data with monthly_predictions array
}

const colorVariants: Record<RetailerKey, string> = {
  ASDA: 'bg-caramel/10',
  MORRISONS: 'bg-berry/10',
  SAINSBURYS: 'bg-gold/10',
  TESCO: 'bg-mint/10',
  Others: 'bg-surface-2'
};

const retailerLogos: Record<RetailerKey, string> = {
  ASDA: 'asda',
  MORRISONS: 'morrisons',
  SAINSBURYS: 'sainsburys',
  TESCO: 'tesco',
  Others: 'others'
};

export const RetailerCard: React.FC<RetailerCardProps> = ({ retailer, data }) => {
  // Calculate total from monthly_predictions array
  const total = data?.monthly_predictions?.reduce((sum: number, month: any) => {
    return sum + (month[retailer] || 0);
  }, 0) || 0;
  
  return (
    <div className={`
      px-3
      py-1 
      rounded-xl 
      ${colorVariants[retailer]} 
      flex-1 
      min-w-[180px]
      shadow-card
      hover:shadow-lift
      transition-all
      duration-300
      transform
      hover:-translate-y-1
      border
      border-line
      backdrop-blur-sm
    `}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center p-2">
          <div className="bg-surface/60 rounded-lg p-1 backdrop-blur-sm">
            <img
              src={`/assets/icons/${retailerLogos[retailer]}.png`}
              alt={retailer}
              className="w-16 h-16 object-contain"
              onError={(e) => {
                // Fallback if image doesn't exist
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-lg font-bold text-ink">
            {total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            <span className="text-sm bg-gold/20 text-caramel ml-1 px-1 rounded-md">kg</span>
          </span>
          <span className="text-xs text-muted font-medium">
            Total Sales
          </span>
        </div>
      </div>
    </div>
  );
};