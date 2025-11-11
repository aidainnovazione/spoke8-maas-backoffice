/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as PbTransit_feed from 'base/otp-builder/dtos/transit_feed.pb';
import * as GoogleProtobufTimestamp from '../../google/protobuf/timestamp.pb';

export enum Status {
  BUILD_STATUS_UNSPECIFIED = 'BUILD_STATUS_UNSPECIFIED',
  COMPLETED = 'COMPLETED',
  SCHEDULED = 'SCHEDULED',
  RUNNING = 'RUNNING',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
  STOPPED = 'STOPPED',
  OFF = 'OFF',
}

export type BuildConfig = {
  name?: string;
  transitFeeds?: PbTransit_feed.TransitFeed[];
};

export type Build = {
  id?: number;
  name?: string;
  startDate?: GoogleProtobufTimestamp.Timestamp;
  endDate?: GoogleProtobufTimestamp.Timestamp;
  status?: Status;
  logs?: string;
  transitFeeds?: PbTransit_feed.TransitFeed[];
  configurations?: string;
  created_at?: GoogleProtobufTimestamp.Timestamp;
  updated_at?: GoogleProtobufTimestamp.Timestamp;
  user?: string;
  tenant?: string;
};
