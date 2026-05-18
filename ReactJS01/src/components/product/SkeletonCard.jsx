import React from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-2xl shadow overflow-hidden">
      <Skeleton height={192} style={{ borderRadius: 0 }} />
      <div className="p-4">
        <Skeleton width="40%" />
        <Skeleton width="80%" className="mt-2" />
        <Skeleton width="60%" className="mt-2" />
        <Skeleton width="30%" className="mt-2" />
      </div>
    </div>
  );
};

export default SkeletonCard;
