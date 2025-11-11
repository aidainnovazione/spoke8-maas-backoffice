/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as GoogleProtobufTimestamp from '../../google/protobuf/timestamp.pb';
import * as GoogleProtobufWrappers from '../../google/protobuf/wrappers.pb';
export type Poi = {
  id?: number;
  name?: string;
  description?: GoogleProtobufWrappers.StringValue;
  latitude?: number;
  longitude?: number;
  created_at?: GoogleProtobufTimestamp.Timestamp;
  updated_at?: GoogleProtobufTimestamp.Timestamp;
};
