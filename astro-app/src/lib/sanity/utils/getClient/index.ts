import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId, useCdn } from '../../config';

export const sanityConfig = {
  projectId,
  dataset,
  useCdn,
  apiVersion,
};

export const client = createClient(sanityConfig)
