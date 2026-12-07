export type Locale = 'es' | 'en';

export interface TranslationDictionary {
  common: {
    appName: string;
    version: string;
    cancel: string;
    saveChanges: string;
    createTask: string;
    switchLanguageAria: string;
  };
  auth: {
    headline: string;
    loginSubtitle: string;
    registerSubtitle: string;
    loginTab: string;
    registerTab: string;
    modeAria: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    forgotPassword: string;
    confirmPasswordLabel: string;
    showPassword: string;
    hidePassword: string;
    showPasswordAria: string;
    hidePasswordAria: string;
    submitLogin: string;
    submitRegister: string;
    continueGithub: string;
    continueGoogle: string;
    footerNote: string;
    showcase: {
      ariaLabel: string;
      commandText: string;
      enterKey: string;
      actionTitle: string;
      actionBadge: string;
      assignText: string;
      shortcutA: string;
      card1Tag: string;
      card1Title: string;
      card2Tag: string;
      card2Title: string;
      caption: string;
    };
    validation: {
      nameRequired: string;
      nameMin: string;
      nameMax: string;
      emailRequired: string;
      emailInvalid: string;
      passwordRequired: string;
      passwordMin: string;
      confirmPasswordRequired: string;
      passwordsMismatch: string;
    };
    errors: {
      generic: string;
      loginFailed: string;
      registerFailed: string;
      forgotPasswordSoon: string;
      oauthSoon: string;
    };
  };
  nav: {
    ariaLabel: string;
    expandSidebar: string;
    collapseSidebar: string;
    projects: string;
    board: string;
    backlog: string;
    sprints: string;
    reports: string;
    settings: string;
    sprintActive: string;
    sprintDaysLeft: string;
    noActiveSprint: string;
    switchProjectAria: string;
    viewAllProjects: string;
    noProjects: string;
  };
  topbar: {
    breadcrumbAria: string;
    searchPlaceholder: string;
    searchAria: string;
    createTask: string;
    userTitle: string;
    userMenuAria: string;
    editProfile: string;
    logout: string;
  };
  projects: {
    title: string;
    subtitle: string;
    newProject: string;
    emptyTitle: string;
    emptySubtitle: string;
    taskSingular: string;
    taskPlural: string;
    modalTitle: string;
    closeModalAria: string;
    nameLabel: string;
    namePlaceholder: string;
    keyLabel: string;
    keyPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    colorLabel: string;
    colors: {
      indigo: string;
      emerald: string;
      amber: string;
    };
    createProject: string;
    validation: {
      nameRequired: string;
      nameMin: string;
      nameMax: string;
      keyLength: string;
      keyAlphanumeric: string;
      descriptionRequired: string;
      descriptionMax: string;
    };
  };
  board: {
    title: string;
    statusBadge: string;
    filtersAria: string;
    filters: {
      all: string;
      mine: string;
      high: string;
      bug: string;
    };
    columns: {
      todo: string;
      in_progress: string;
      in_review: string;
      done: string;
    };
    addTaskInColumnAria: string;
    emptyColumn: string;
    dragging: string;
  };
  taskModal: {
    newTitle: string;
    editTitle: string;
    closeAria: string;
    titlePlaceholder: string;
    titleAria: string;
    writeTab: string;
    previewTab: string;
    descriptionPlaceholder: string;
    descriptionAria: string;
    emptyPreview: string;
    statusLabel: string;
    priorityLabel: string;
    assigneeLabel: string;
    unassignedOption: string;
    groupLabel: string;
    noGroupOption: string;
    tagLabel: string;
    creatingInSprint: string;
    editingInSprint: string;
    submitCreate: string;
    submitSave: string;
    deleteTask: string;
    confirmDeleteTask: string;
    validation: {
      titleRequired: string;
      titleMin: string;
      titleMax: string;
      descriptionMax: string;
    };
    priorities: {
      Alta: string;
      Media: string;
      Baja: string;
    };
    tags: {
      Feature: string;
      Bug: string;
      Refactor: string;
      DevOps: string;
      Backend: string;
      Setup: string;
      Auth: string;
      Reports: string;
    };
  };
  backlog: {
    activeSprintTitle: string;
    generalBacklogTitle: string;
    activeBadge: string;
    plannedBadge: string;
    addButton: string;
    emptySection: string;
    detail: {
      closeAria: string;
      priority: string;
      assignee: string;
      tags: string;
      sprint: string;
      descriptionTitle: string;
      commentsTitle: string;
      addCommentPlaceholder: string;
      sendComment: string;
      emptyComments: string;
    };
  };
  comingSoon: {
    description: string;
  };
  sprints: {
    title: string;
    createButton: string;
    emptyState: string;
    statuses: {
      active: string;
      planned: string;
      closed: string;
    };
    actions: {
      closeSprint: string;
      startSprint: string;
      viewSummary: string;
    };
    pointsUnit: string;
    modalTitle: string;
    closeModalAria: string;
    nameLabel: string;
    namePlaceholder: string;
    dateRangeLabel: string;
    dateRangePlaceholder: string;
    startDateLabel: string;
    endDateLabel: string;
    pointsLabel: string;
    submitCreate: string;
    validation: {
      nameRequired: string;
      dateRangeRequired: string;
      startDateRequired: string;
      endDateRequired: string;
      endBeforeStart: string;
      pointsMin: string;
    };
  };
  reports: {
    title: string;
    kpis: {
      velocityLabel: string;
      velocityValue: string;
      velocitySub: string;
      completedLabel: string;
      completedValue: string;
      completedSub: string;
      cycleTimeLabel: string;
      cycleTimeValue: string;
      cycleTimeSub: string;
      openBugsLabel: string;
      openBugsSub: string;
    };
    burndownTitle: string;
    dayLabel: string;
    pointsRemaining: string;
  };
  settings: {
    title: string;
    subtitle: string;
    switchProjectLabel: string;
    readOnlyNotice: string;
    tabs: {
      all: string;
      general: string;
      team: string;
      groups: string;
      danger: string;
    };
    generalTitle: string;
    projectNameLabel: string;
    prefixLabel: string;
    descriptionLabel: string;
    colorLabel: string;
    saveButton: string;
    savedMessage: string;
    membersTitle: string;
    inviteEmailPlaceholder: string;
    addMemberButton: string;
    removeMemberAria: string;
    ownerTag: string;
    emptyMembers: string;
    dangerTitle: string;
    dangerDescription: string;
    deleteButton: string;
    deleteConfirmButton: string;
    cancelDeleteButton: string;
    customRolesTitle: string;
    customRolePlaceholder: string;
    addRoleButton: string;
    noCustomRoles: string;
    noRoleOption: string;
    groupsTitle: string;
    groupPlaceholder: string;
    addGroupButton: string;
    noGroups: string;
    addMemberToGroupPlaceholder: string;
    addToGroupButton: string;
    noGroupMembers: string;
    roles: {
      admin: string;
      developer: string;
    };
  };
  profile: {
    title: string;
    infoTitle: string;
    nameLabel: string;
    emailLabel: string;
    saveProfileButton: string;
    profileSavedMessage: string;
    passwordTitle: string;
    currentPasswordLabel: string;
    newPasswordLabel: string;
    confirmNewPasswordLabel: string;
    changePasswordButton: string;
    passwordSavedMessage: string;
    validation: {
      nameMin: string;
      currentPasswordRequired: string;
      newPasswordMin: string;
      passwordsMismatch: string;
    };
  };
}
