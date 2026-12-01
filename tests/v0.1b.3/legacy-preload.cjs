'use strict';

// The historical test files stay byte-for-byte unchanged. Their sole version
// parameter is the namespace expected by the existing persistence tests.
// This does not change application code, test cases or fixture contents.
require('../v0.1b.2/support.cjs').PREFIX = 'chemki.proteinlab.v01b3.';
