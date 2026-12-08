---
title: 数据独立同分布的作用
published: 2026-12-08
description: '独立同分布（i.i.d.）通常被当成训练数据的默认属性，不满足会有什么影响呢？本文将对这个问题进行分析。'
image: ''
tags: [Math, LLM, IID]
category: 'ML'
draft: false 
lang: ''
---

独立同分布就是说，数据之间互不影响，不会出现 $Y=X^2$ 这样的情况，且服从同一分布。

像马尔可夫链、时间序列数据这种就不是相互独立的，后一状态的数据依赖前一状态。

数据 i.i.d. 在保护以下问题：

第一，样本平均值 $\hat R_n$ 是否以足够快的速度逼近真实期望 $R$；
第二，$\hat R_n$ 是否在逼近同一个 $R$。

### 不独立

即使数据直接不独立，训练也能达到不错的效果，比如后训练时采用了大量相似内容的语料，是否打乱数据顺序也影响了数据的时序特征。但这意味着训练的方差会变大。

设样本 $X_1,\dots,X_n$ ，$\mathbb{E}[X_i]=\mu$，$\mathrm{Var}(X_i)=\sigma^2>0$，则样本均值：
$$
\bar X=\frac{1}{n}\sum_{i=1}^n X_i
$$
样本方差：
$$
\begin{align}
\mathrm{Var}(\bar X)&=\mathrm{Var}\bigg(\frac{1}{n}\sum_{i=1}^n X_i\bigg)\\
&=\frac{1}{n^2}\sum_{i=1}^n \mathrm{Var}(X_i)+\frac{2}{n^2}\sum_{i<j}^n \mathrm{Cov}(X_i,X_j)\\
&=\frac{1}{n^2}\cdot n\sigma^2+\frac{2}{n^2}\cdot \frac{n(n-1)}{2}\rho\sigma^2\\
&=\frac{\sigma^2}{n}+\frac{n-1}{n}\rho\sigma^2\\
&=\frac{\sigma^2}{n}[1+(n-1)\rho]
\end{align}
$$
当样本相互独立时，协方差为 0，所以不独立会使样本方差变大（正相关样本）。

### 不同分布

从均值估计角度来看：

设训练样本 $X_i\sim P_i,\quad i=1,\dots,n\quad \mathbb{E}_{P_i}[X]=\mu_i$，目标分布 $\mathbb{E}_{P}[X]=\mu$，用样本均值估计：
$$
\begin{align}
\hat \mu&=\frac{1}{n}\sum_{i=1}^n X_i\\
\mathbb{E}[\hat\mu]&=\frac{1}{n}\sum_{i=1}^n \mathbb{E}[X_i]=\frac{1}{n}\sum_{i=1}^n \mu_i\\
\mathrm{Bias}(\hat\mu)&=\mathbb{E}[\hat\mu]-\mu=\frac{1}{n}\sum_{i=1}^n (\mu_i-\mu)
\end{align}
$$
假设有 $K$ 个域，第 $k$ 个域分布为 $P_k$，训练采样权重为 $w_k$，目标混合权重为 $q_k$，则：
$$
\mathbb{E}[\hat\mu]=\sum_{k=1}^K w_k\mu_k\quad \mu=\sum_{k=1}^K q_k\mu_k\\
\mathrm{Bias}(\hat\mu)=\sum_{k=1}^K (w_k-q_k)\mu_k
$$
如果采样权重与目标权重一致，则偏差为 0。然而训练数据的分布通常不同于真实用户的输入分布。
