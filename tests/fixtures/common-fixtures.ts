import { test as baseTest } from './pom-fixture';
import { CommonUtils } from '../../utils/CommonUtils';

type commonfixture={
    commonutil: CommonUtils;
}




export const test = baseTest.extend<commonfixture>({
  commonutil: async ({}, use) => {
    await use(new CommonUtils());
  },
});
