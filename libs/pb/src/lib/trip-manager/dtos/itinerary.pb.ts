/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as GoogleProtobufWrappers from '../../google/protobuf/wrappers.pb';
export type Itinerary = {
  id?: number;
  start?: string;
  end?: string;
  duration?: number;
  numberOfTransfers?: number;
  legs?: Leg[];
  created_at?: string;
  updated_at?: string;
  user?: string;
  tenant?: string;
};

export type Leg = {
  duration?: number;
  distance?: number;
  mode?: string;
  from?: Place;
  to?: Place;
  start?: Schedule;
  end?: Schedule;
  route?: Route;
  legGeometry?: LegGeometry;
  intermediateStops?: IntermediateStop[];
  steps?: Step[];
  trip?: TripOtp;
};

export type Place = {
  lat?: number;
  lon?: number;
  arrival?: Schedule;
  departure?: Schedule;
  stop?: Stop;
};

export type Schedule = {
  scheduledTime?: string;
};

export type Stop = {
  gtfsId?: string;
};

export type Route = {
  gtfsId?: string;
  agency?: Agency;
  longName?: string;
  shortName?: string;
  color?: GoogleProtobufWrappers.StringValue;
};

export type LegGeometry = {
  points?: string;
  length?: number;
};

export type IntermediateStop = {
  name?: string;
  lat?: number;
  lon?: number;
};

export type Step = {
  streetName?: string;
  distance?: number;
  lat?: number;
  lon?: number;
};

export type TripOtp = {
  gtfsId?: string;
};

export type Agency = {
  id?: string;
};
