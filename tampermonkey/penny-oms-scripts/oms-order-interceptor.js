// ==UserScript==
// @name         Penny-OMS工单弹窗接口强制拦截（终极版）
// @namespace    http://tampermonkey.net/
// @version      2.0
// @description  强制拦截 getMyOrdersByType 接口，返回空数组，修复只读属性赋值失效问题
// @match        http://192.168.3.128:9903/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    // 目标接口路径（只要URL包含这段就拦截）
    const TARGET_URL_PATH = '/api/api/ITOrder/getMyOrdersByType';

    // 伪造的响应数据
    const MOCK_DATA = {
        code: 0,
        msg: 'ok',
        data: []
    };
    const MOCK_DATA_STR = JSON.stringify(MOCK_DATA);

    console.log('%c[接口拦截] 脚本已加载，目标路径：' + TARGET_URL_PATH, 'color: #2ecc71; font-weight: bold;');

    // ========== 1. 拦截 XMLHttpRequest（核心修复：属性劫持） ==========
    const originalXhrOpen = XMLHttpRequest.prototype.open;
    const originalResponseTextDesc = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseText');
    const originalResponseDesc = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'response');

    XMLHttpRequest.prototype.open = function (method, url, ...args) {
        const urlStr = String(url);
        this._isTargetApi = urlStr.includes(TARGET_URL_PATH);

        if (this._isTargetApi) {
            console.log('%c[接口拦截] 命中目标XHR请求：' + urlStr, 'color: #f39c12;');

            // 重写 responseText 读取器，强制返回伪造数据
            Object.defineProperty(this, 'responseText', {
                get: () => MOCK_DATA_STR,
                configurable: true,
                enumerable: true
            });

            // 重写 response 读取器
            Object.defineProperty(this, 'response', {
                get: () => MOCK_DATA_STR,
                configurable: true,
                enumerable: true
            });

            // 兼容部分框架读取 responseJSON
            Object.defineProperty(this, 'responseJSON', {
                get: () => MOCK_DATA,
                configurable: true,
                enumerable: true
            });
        }

        return originalXhrOpen.apply(this, [method, url, ...args]);
    };

    // ========== 2. 拦截 Fetch API ==========
    const originalFetch = window.fetch;
    window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : input?.url || '';

        if (url.includes(TARGET_URL_PATH)) {
            console.log('%c[接口拦截] 命中目标Fetch请求：' + url, 'color: #f39c12;');

            // 返回伪造的 Response 对象，完全模拟真实响应
            return Promise.resolve(new Response(MOCK_DATA_STR, {
                status: 200,
                statusText: 'OK',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8'
                }
            }));
        }

        return originalFetch.apply(this, arguments);
    };

    // ========== 3. 额外兜底：拦截 jQuery.ajax（如果页面用了jQuery） ==========
    if (window.jQuery) {
        window.jQuery(document).ajaxComplete((event, xhr, settings) => {
            if (settings.url?.includes(TARGET_URL_PATH)) {
                console.log('%c[接口拦截] 命中jQuery请求，强制覆盖响应', 'color: #f39c12;');
                xhr.responseText = MOCK_DATA_STR;
                xhr.response = MOCK_DATA_STR;
            }
        });
    }
})();